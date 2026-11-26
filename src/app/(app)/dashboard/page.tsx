import Link from "next/link";
import { AlertTriangle, ArrowRight, MessageCircle, UserCheck, Users, Wallet } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import {
  addDays,
  daysBetween,
  formatINR,
  greeting,
  startOfDay,
  whatsappLink,
} from "@/lib/utils";
import { PageHeader } from "@/components/PageHeader";
import { Reveal } from "@/components/motion";
import { RevenueChart } from "@/components/RevenueChart";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireUser();
  const gymId = user.gymId;

  const today = startOfDay();
  const in7 = addDays(today, 7);
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const sixMonthsAgo = new Date(today.getFullYear(), today.getMonth() - 5, 1);

  const [activeMemberships, expiring, revenueAgg, checkInsToday, dues, recentPayments] =
    await Promise.all([
      // Distinct members who currently hold an unexpired membership.
      prisma.membership.findMany({
        where: { gymId, startDate: { lte: today }, endDate: { gte: today } },
        distinct: ["memberId"],
        select: { memberId: true },
      }),
      // Members whose latest membership ends within the next 7 days.
      prisma.membership.findMany({
        where: { gymId, endDate: { gte: today, lte: in7 } },
        orderBy: { endDate: "asc" },
        include: { member: true, plan: true },
      }),
      prisma.payment.aggregate({
        where: { gymId, paidAt: { gte: monthStart } },
        _sum: { amount: true },
      }),
      prisma.attendance.count({ where: { gymId, checkedInAt: { gte: today } } }),
      prisma.membership.aggregate({
        where: { gymId, dueAmount: { gt: 0 } },
        _sum: { dueAmount: true },
        _count: true,
      }),
      prisma.payment.findMany({
        where: { gymId, paidAt: { gte: sixMonthsAgo } },
        select: { amount: true, paidAt: true },
      }),
    ]);

  // Only keep an expiring membership if the member has no later renewal already booked.
  const expiringIds = expiring.map((m) => m.memberId);
  const renewed = expiringIds.length
    ? await prisma.membership.findMany({
        where: { gymId, memberId: { in: expiringIds }, endDate: { gt: in7 } },
        select: { memberId: true },
      })
    : [];
  const renewedSet = new Set(renewed.map((r) => r.memberId));
  const expiringSoon = expiring.filter((m) => !renewedSet.has(m.memberId));

  // Revenue per month for the last 6 months.
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(today.getFullYear(), today.getMonth() - (5 - i), 1);
    return {
      key: `${d.getFullYear()}-${d.getMonth()}`,
      label: d.toLocaleString("en-IN", { month: "short" }),
      value: 0,
    };
  });
  for (const p of recentPayments) {
    const k = `${p.paidAt.getFullYear()}-${p.paidAt.getMonth()}`;
    const slot = months.find((m) => m.key === k);
    if (slot) slot.value += p.amount;
  }

  const stats = [
    { label: "Active members", value: String(activeMemberships.length), icon: Users, tone: "bg-emerald-50 text-emerald-600" },
    { label: "Expiring in 7 days", value: String(expiringSoon.length), icon: AlertTriangle, tone: "bg-amber-50 text-amber-600" },
    { label: "Collected this month", value: formatINR(revenueAgg._sum.amount ?? 0), icon: Wallet, tone: "bg-brand-50 text-brand-600" },
    { label: "Checked in today", value: String(checkInsToday), icon: UserCheck, tone: "bg-sky-50 text-sky-600" },
  ];

  return (
    <>
      <PageHeader
        title={`${greeting()}, ${user.name?.split(" ")[0] ?? "there"}`}
        subtitle="Here's how your gym is doing today."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, tone }, i) => (
          <Reveal key={label} delay={0.05 * i}>
            <div className="rounded-2xl bg-white p-5 shadow-card">
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}>
                <Icon className="h-5 w-5" />
              </div>
              <p className="mt-4 text-2xl font-bold text-slate-900">{value}</p>
              <p className="text-sm text-slate-500">{label}</p>
            </div>
          </Reveal>
        ))}
      </div>

      {(dues._count ?? 0) > 0 && (
        <Reveal delay={0.25} className="mt-4">
          <Link
            href="/payments"
            className="flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 transition hover:bg-amber-100/60"
          >
            <div>
              <p className="font-semibold text-amber-900">
                {formatINR(dues._sum.dueAmount ?? 0)} pending from {dues._count} membership
                {dues._count === 1 ? "" : "s"}
              </p>
              <p className="text-sm text-amber-700">Tap to collect</p>
            </div>
            <ArrowRight className="h-5 w-5 text-amber-700" />
          </Link>
        </Reveal>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Reveal delay={0.3} className="lg:col-span-3">
          <div className="h-full rounded-2xl bg-white p-6 shadow-card">
            <h2 className="font-semibold text-slate-900">Revenue, last 6 months</h2>
            <div className="mt-6">
              <RevenueChart data={months} />
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.35} className="lg:col-span-2">
          <div className="h-full rounded-2xl bg-white p-6 shadow-card">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-slate-900">Expiring this week</h2>
              <Link href="/members?filter=expiring" className="text-sm font-medium text-brand-600 hover:underline">
                View all
              </Link>
            </div>

            {expiringSoon.length === 0 ? (
              <p className="mt-6 text-sm text-slate-500">No memberships expiring in the next 7 days.</p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100">
                {expiringSoon.slice(0, 6).map((m) => {
                  const left = daysBetween(new Date(), m.endDate);
                  const msg = `Hi ${m.member.name}, your ${m.plan.name} membership at ${user.gymName} ${
                    left === 0 ? "expires today" : `expires in ${left} day${left === 1 ? "" : "s"}`
                  }. Renew soon to keep your streak going!`;
                  return (
                    <li key={m.id} className="flex items-center justify-between gap-3 py-3">
                      <Link href={`/members/${m.memberId}`} className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900">{m.member.name}</p>
                        <p className="text-xs text-slate-500">
                          {left === 0 ? "Expires today" : `${left} day${left === 1 ? "" : "s"} left`}
                        </p>
                      </Link>
                      <a
                        href={whatsappLink(m.member.phone, msg)}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Remind ${m.member.name} on WhatsApp`}
                        className="rounded-lg bg-emerald-50 p-2 text-emerald-600 transition hover:bg-emerald-100"
                      >
                        <MessageCircle className="h-4 w-4" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </Reveal>
      </div>
    </>
  );
}
