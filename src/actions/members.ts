"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { addDays, normalizePhone, startOfDay } from "@/lib/utils";
import type { ActionState } from "@/lib/types";

const methodEnum = z.enum(["CASH", "UPI", "CARD", "OTHER"]);

const createSchema = z.object({
  name: z.string().trim().min(2, "Enter the member's name"),
  phone: z
    .string()
    .transform(normalizePhone)
    .refine((p) => p.length === 10, "Enter a valid 10-digit mobile number"),
  email: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
  planId: z.string().min(1, "Choose a plan"),
  amountPaid: z.coerce.number().int().min(0, "Amount can't be negative"),
  method: methodEnum,
});

export async function createMember(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();

  const parsed = createSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone") ?? "",
    email: formData.get("email") ?? "",
    planId: formData.get("planId"),
    amountPaid: formData.get("amountPaid") || 0,
    method: formData.get("method") || "CASH",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid details" };
  const data = parsed.data;

  const plan = await prisma.plan.findFirst({
    where: { id: data.planId, gymId: user.gymId, active: true },
  });
  if (!plan) return { error: "That plan isn't available" };
  if (data.amountPaid > plan.price) {
    return { error: `Amount paid can't be more than the plan price (₹${plan.price})` };
  }

  const start = startOfDay();
  const end = addDays(start, plan.durationDays - 1);

  let memberId: string;
  try {
    memberId = await prisma.$transaction(async (tx) => {
      const member = await tx.member.create({
        data: {
          gymId: user.gymId,
          name: data.name,
          phone: data.phone,
          email: data.email || null,
        },
      });
      const membership = await tx.membership.create({
        data: {
          gymId: user.gymId,
          memberId: member.id,
          planId: plan.id,
          startDate: start,
          endDate: end,
          price: plan.price,
          paidAmount: data.amountPaid,
          dueAmount: plan.price - data.amountPaid,
        },
      });
      if (data.amountPaid > 0) {
        await tx.payment.create({
          data: {
            gymId: user.gymId,
            memberId: member.id,
            membershipId: membership.id,
            amount: data.amountPaid,
            method: data.method,
          },
        });
      }
      return member.id;
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return { error: "A member with this phone number already exists" };
    }
    throw e;
  }

  revalidatePath("/members");
  revalidatePath("/dashboard");
  revalidatePath("/payments");
  redirect(`/members/${memberId}`);
}

const renewSchema = z.object({
  memberId: z.string().min(1),
  planId: z.string().min(1, "Choose a plan"),
  amountPaid: z.coerce.number().int().min(0, "Amount can't be negative"),
  method: methodEnum,
});

export async function renewMembership(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();

  const parsed = renewSchema.safeParse({
    memberId: formData.get("memberId"),
    planId: formData.get("planId"),
    amountPaid: formData.get("amountPaid") || 0,
    method: formData.get("method") || "CASH",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid details" };
  const data = parsed.data;

  const [member, plan] = await Promise.all([
    prisma.member.findFirst({
      where: { id: data.memberId, gymId: user.gymId },
      include: { memberships: { orderBy: { endDate: "desc" }, take: 1 } },
    }),
    prisma.plan.findFirst({ where: { id: data.planId, gymId: user.gymId, active: true } }),
  ]);
  if (!member) return { error: "Member not found" };
  if (!plan) return { error: "That plan isn't available" };
  if (data.amountPaid > plan.price) {
    return { error: `Amount paid can't be more than the plan price (₹${plan.price})` };
  }

  // If the current membership is still running, the renewal starts the day after it ends.
  const today = startOfDay();
  const latestEnd = member.memberships[0]?.endDate;
  const start = latestEnd && latestEnd >= today ? addDays(latestEnd, 1) : today;
  const end = addDays(start, plan.durationDays - 1);

  await prisma.$transaction(async (tx) => {
    const membership = await tx.membership.create({
      data: {
        gymId: user.gymId,
        memberId: member.id,
        planId: plan.id,
        startDate: start,
        endDate: end,
        price: plan.price,
        paidAmount: data.amountPaid,
        dueAmount: plan.price - data.amountPaid,
      },
    });
    if (data.amountPaid > 0) {
      await tx.payment.create({
        data: {
          gymId: user.gymId,
          memberId: member.id,
          membershipId: membership.id,
          amount: data.amountPaid,
          method: data.method,
        },
      });
    }
  });

  revalidatePath(`/members/${member.id}`);
  revalidatePath("/members");
  revalidatePath("/dashboard");
  revalidatePath("/payments");
  return { ok: true, message: "Membership renewed" };
}
