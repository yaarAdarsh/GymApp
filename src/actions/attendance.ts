"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { daysBetween, memberStatus, normalizePhone, startOfDay } from "@/lib/utils";
import type { CheckInResult } from "@/lib/types";

/**
 * Check a member in by id (when picked from a list of matches) or by a phone/name query.
 * Members with an expired membership are not checked in; the result tells the desk to renew them.
 * A member is only checked in once per day.
 */
export async function checkIn(_prev: CheckInResult, formData: FormData): Promise<CheckInResult> {
  const user = await requireUser();

  const memberId = String(formData.get("memberId") ?? "").trim();
  const query = String(formData.get("query") ?? "").trim();

  let member;
  if (memberId) {
    member = await prisma.member.findFirst({ where: { id: memberId, gymId: user.gymId } });
  } else {
    if (query.length < 2) return { error: "Enter a phone number or name" };

    const digits = normalizePhone(query);
    const looksLikePhone = /^[\d\s+()-]+$/.test(query) && digits.length >= 4;
    const matches = await prisma.member.findMany({
      where: looksLikePhone
        ? { gymId: user.gymId, phone: { contains: digits } }
        : { gymId: user.gymId, name: { contains: query, mode: "insensitive" } },
      orderBy: { name: "asc" },
      take: 6,
    });

    if (matches.length === 0) return { error: "No member found" };
    if (matches.length > 1) {
      return {
        matches: matches.map((m) => ({ id: m.id, name: m.name, phone: m.phone })),
      };
    }
    member = matches[0];
  }
  if (!member) return { error: "Member not found" };

  const latest = await prisma.membership.findFirst({
    where: { memberId: member.id, gymId: user.gymId },
    orderBy: { endDate: "desc" },
  });

  const status = memberStatus(latest?.endDate);
  const info = {
    id: member.id,
    name: member.name,
    status,
    endDate: latest ? latest.endDate.toISOString() : null,
    daysLeft: latest ? daysBetween(new Date(), latest.endDate) : null,
  };

  if (status === "expired" || status === "none") return { ok: false, member: info };

  const today = startOfDay();
  const already = await prisma.attendance.findFirst({
    where: { memberId: member.id, gymId: user.gymId, checkedInAt: { gte: today } },
  });
  if (already) return { ok: true, already: true, member: info };

  await prisma.attendance.create({ data: { gymId: user.gymId, memberId: member.id } });

  revalidatePath("/attendance");
  revalidatePath("/dashboard");
  return { ok: true, member: info };
}
