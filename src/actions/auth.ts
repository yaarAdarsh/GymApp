"use server";

import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import type { ActionState } from "@/lib/types";

const schema = z.object({
  gymName: z.string().trim().min(2, "Enter your gym's name"),
  name: z.string().trim().min(2, "Enter your name"),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

const DEFAULT_PLANS = [
  { name: "Monthly", durationDays: 30, price: 1000 },
  { name: "Quarterly", durationDays: 90, price: 2700 },
  { name: "Half-yearly", durationDays: 180, price: 5000 },
  { name: "Yearly", durationDays: 365, price: 9000 },
];

/** Creates a gym, its owner account and a starter set of plans. */
export async function registerGym(input: {
  gymName: string;
  name: string;
  email: string;
  password: string;
}): Promise<ActionState> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid details" };
  }
  const { gymName, name, email, password } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return { error: "An account with this email already exists" };

  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.gym.create({
    data: {
      name: gymName,
      users: { create: { name, email, passwordHash, role: "OWNER" } },
      plans: { create: DEFAULT_PLANS },
    },
  });

  return { ok: true };
}
