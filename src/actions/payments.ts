"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import type { ActionState } from "@/lib/types";

const schema = z.object({
  membershipId: z.string().min(1),
  amount: z.coerce.number().int().min(1, "Enter an amount"),
  method: z.enum(["CASH", "UPI", "CARD", "OTHER"]),
});

/** Records a payment against a membership that still has a balance due. */
export async function collectDue(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();

  const parsed = schema.safeParse({
    membershipId: formData.get("membershipId"),
    amount: formData.get("amount"),
    method: formData.get("method") || "CASH",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid details" };
  const { membershipId, amount, method } = parsed.data;

  const membership = await prisma.membership.findFirst({
    where: { id: membershipId, gymId: user.gymId },
  });
  if (!membership) return { error: "Membership not found" };
  if (amount > membership.dueAmount) {
    return { error: `Only ₹${membership.dueAmount} is due on this membership` };
  }

  await prisma.$transaction([
    prisma.payment.create({
      data: {
        gymId: user.gymId,
        memberId: membership.memberId,
        membershipId: membership.id,
        amount,
        method,
      },
    }),
    prisma.membership.update({
      where: { id: membership.id },
      data: { paidAmount: { increment: amount }, dueAmount: { decrement: amount } },
    }),
  ]);

  revalidatePath("/payments");
  revalidatePath("/dashboard");
  revalidatePath(`/members/${membership.memberId}`);
  return { ok: true, message: "Payment recorded" };
}
