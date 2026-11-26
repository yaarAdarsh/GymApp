import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { formatDate, formatINR, whatsappLink } from "@/lib/utils";
import { MessageCircle } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Reveal, RevealRow } from "@/components/motion";
import { CollectDueButton } from "@/components/CollectDueButton";

export const dynamic = "force-dynamic";

export default async function PaymentsPage() {
  const user = await requireUser();
  const gymId = user.gymId;

  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

  const [dues, payments, monthTotal] = await Promise.all([
    prisma.membership.findMany({
      where: { gymId, dueAmount: { gt: 0 } },
      orderBy: { endDate: "asc" },
      include: { member: true, plan: true },
    }),
    prisma.payment.findMany({
      where: { gymId },
      orderBy: { paidAt: "desc" },
      take: 30,
      include: { member: true },
    }),
    prisma.payment.aggregate({ where: { gymId, paidAt: { gte: monthStart } }, _sum: { amount: true } }),
  ]);

  const totalDue = dues.reduce((s, d) => s + d.dueAmount, 0);

  return (
    <>
      <PageHeader title="Payments" subtitle="Pending dues and recent collections." />

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <Reveal>
          <div className="rounded-2xl bg-white p-5 shadow-card">
            <p className="text-sm text-slate-500">Collected this month</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{formatINR(monthTotal._sum.amount ?? 0)}</p>
          </div>
        </Reveal>
        <Reveal delay={0.05}>
          <div className="rounded-2xl bg-white p-5 shadow-card">
            <p className="text-sm text-slate-500">Total pending</p>
            <p className={`mt-1 text-2xl font-bold ${totalDue > 0 ? "text-red-600" : "text-slate-900"}`}>
              {formatINR(totalDue)}
            </p>
          </div>
        </Reveal>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Reveal delay={0.1}>
          <div className="h-full rounded-2xl bg-white p-6 shadow-card">
            <h2 className="font-semibold text-slate-900">Pending dues</h2>
            {dues.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">Nothing pending. Everyone is paid up.</p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100">
                {dues.map((d) => (
                  <li key={d.id} className="flex items-center justify-between gap-3 py-3">
                    <Link href={`/members/${d.memberId}`} className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">{d.member.name}</p>
                      <p className="text-xs text-slate-500">
                        {d.plan.name} · {formatINR(d.dueAmount)} due
                      </p>
                    </Link>
                    <div className="flex items-center gap-2">
                      <a
                        href={whatsappLink(
                          d.member.phone,
                          `Hi ${d.member.name}, a balance of ${formatINR(d.dueAmount)} is pending for your ${d.plan.name} membership at ${user.gymName}. Please clear it at your convenience. Thank you!`
                        )}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Remind ${d.member.name} on WhatsApp`}
                        className="rounded-lg bg-emerald-50 p-2 text-emerald-600 transition hover:bg-emerald-100"
                      >
                        <MessageCircle className="h-4 w-4" />
                      </a>
                      <CollectDueButton membershipId={d.id} memberName={d.member.name} due={d.dueAmount} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Reveal>

        <Reveal delay={0.15}>
          <div className="h-full rounded-2xl bg-white p-6 shadow-card">
            <h2 className="font-semibold text-slate-900">Recent payments</h2>
            {payments.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">No payments recorded yet.</p>
            ) : (
              <div className="mt-4 divide-y divide-slate-100">
                {payments.map((p, i) => (
                  <RevealRow key={p.id} index={i} className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-sm font-medium text-slate-900">{p.member.name}</p>
                      <p className="text-xs text-slate-500">
                        {formatDate(p.paidAt)} · {p.method}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-emerald-600">+{formatINR(p.amount)}</span>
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
