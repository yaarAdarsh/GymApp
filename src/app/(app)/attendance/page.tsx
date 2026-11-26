import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { formatTime, startOfDay } from "@/lib/utils";
import { PageHeader } from "@/components/PageHeader";
import { Reveal, RevealRow } from "@/components/motion";
import { CheckIn } from "@/components/CheckIn";

export const dynamic = "force-dynamic";

export default async function AttendancePage() {
  const user = await requireUser();

  const today = await prisma.attendance.findMany({
    where: { gymId: user.gymId, checkedInAt: { gte: startOfDay() } },
    orderBy: { checkedInAt: "desc" },
    include: { member: true },
  });

  return (
    <>
      <PageHeader title="Check-in" subtitle="Type a phone number or name at the front desk." />

      <div className="grid gap-6 lg:grid-cols-5">
        <Reveal delay={0.05} className="lg:col-span-3">
          <div className="rounded-2xl bg-white p-6 shadow-card">
            <CheckIn />
          </div>
        </Reveal>

        <Reveal delay={0.1} className="lg:col-span-2">
          <div className="h-full rounded-2xl bg-white p-6 shadow-card">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-slate-900">Today</h2>
              <span className="rounded-full bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-700">
                {today.length} in
              </span>
            </div>
            {today.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">No check-ins yet today.</p>
            ) : (
              <div className="mt-4 divide-y divide-slate-100">
                {today.map((a, i) => (
                  <RevealRow key={a.id} index={i} className="flex items-center justify-between py-3">
                    <Link
                      href={`/members/${a.memberId}`}
                      className="text-sm font-medium text-slate-900 hover:text-brand-600"
                    >
                      {a.member.name}
                    </Link>
                    <span className="text-xs text-slate-500">{formatTime(a.checkedInAt)}</span>
                  </RevealRow>
                ))}
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </>
  );
}
