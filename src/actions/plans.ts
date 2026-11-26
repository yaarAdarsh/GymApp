"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import type { ActionState } from "@/lib/types";

const schema = z.object({
  name: z.string().trim().min(2, "Give the plan a name"),
  durationDays: z.coerce.number().int().min(1, "Duration must be at least 1 day").max(1095),
  price: z.coerce.number().int().min(0, "Price can't be negative"),
});

export async function createPlan(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();

  const parsed = schema.safeParse({
    name: formData.get("name"),
    durationDays: formData.get("durationDays"),
    price: formData.get("price"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid details" };

  await prisma.plan.create({ data: { ...parsed.data, gymId: user.gymId } });

  revalidatePath("/plans");
  return { ok: true, message: "Plan added" };
}

/** Archive or restore a plan. Existing memberships keep working either way. */
export async function togglePlan(planId: string) {
  const user = await requireUser();

  const plan = await prisma.plan.findFirst({ where: { id: planId, gymId: user.gymId } });
  if (!plan) return;

  await prisma.plan.update({ where: { id: plan.id }, data: { active: !plan.active } });
  revalidatePath("/plans");
}
