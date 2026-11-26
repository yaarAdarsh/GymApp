import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarCheck, MessageCircle, Phone } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import {
  daysBetween,
  formatDate,
  formatINR,
  formatTime,
  memberStatus,
  whatsappLink,
} from "@/lib/utils";
import { Reveal } from "@/components/motion";
import { StatusBadge } from "@/components/StatusBadge";
import { RenewButton } from "@/components/RenewButton";
import { CollectDueButton } from "@/components/CollectDueButton";

export const dynamic = "force-dynamic";

export default async function MemberDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;

  const [member, plans] = await Promise.all([
    prisma.member.findFirst({
      where: { id, gymId: user.gymId },
      include: {
        memberships: { orderBy: { endDate: "desc" }, include: { plan: true } },
        payments: { orderBy: { paidAt: "desc" }, take: 10 },
        attendances: { orderBy: { checkedInAt: "desc" }, take: 8 },
      },
    }),
    prisma.plan.findMany({
      where: { gymId: user.gymId, active: true },
      orderBy: { durationDays: "asc" },
      select: { id: true, name: true, price: true, durationDays: true },
    }),
  ]);
  if (!member) notFound();

  const latest = member.memberships[0];
  const status = memberStatus(latest?.endDate);
  const left = latest ? daysBetween(new Date(), latest.endDate) : null;
  const totalDue = member.memberships.reduce((s, m) => s + m.dueAmount, 0);

  const reminder = `Hi ${member.name}, this is ${user.gymName}. ${
    latest
      ? left !== null && left >= 0
        ? `Your ${latest.plan.name} membership expires on ${formatDate(latest.endDate)}.`
        : `Your membership expired on ${formatDate(latest.endDate)}.`
      : ""
  } Renew soon to keep training with us!`;

  return (
    <>
      <Reveal>
        <Link
          href="/members"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          All members
        </Link>
      </Reveal>

      <Reveal delay={0.05}>
        <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl bg-white p-6 shadow-card">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-100 text-xl font-bold text-brand-700">
              {member.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{member.name}</h1>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5" />
                  {member.phone}
                </span>
                <span>Joined {formatDate(member.joinedAt)}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={whatsappLink(member.phone, reminder)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
            <RenewButton memberId={member.id} plans={plans} />
          </div>
        </div>
      </Reveal>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Reveal delay={0.1} className="lg:col-span-1">
          <div className="h-full rounded-2xl bg-white p-6 shadow-card">
            <h2 className="font-semibold text-slate-900">Membership</h2>
            <div className="mt-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">Status</span>
                <StatusBadge status={status} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">Plan</span>
                <span className="text-sm font-medium">{latest?.plan.name ?? "–"}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">Expires</span>
                <span className="text-sm font-medium">
                  {latest ? formatDate(latest.endDate) : "–"}
                </span>
              </div>
              {left !== null && left >= 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Days left</span>
                  <span className="text-sm font-medium">{left}</span>
                </div>
              )}
              <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="text-sm text-slate-500">Balance due</span>
                <span className={`text-sm font-semibold ${totalDue > 0 ? "text-red-600" : "text-slate-900"}`}>
                  {formatINR(totalDue)}
                </span>
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.15} className="lg:col-span-2">
          <div className="h-full rounded-2xl bg-white p-6 shadow-card">
            <h2 className="font-semibold text-slate-900">Membership history</h2>
            <ul className="mt-4 divide-y divide-slate-100">
              {member.memberships.map((ms) => (
                <li key={ms.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{ms.plan.name}</p>
                    <p className="text-xs text-slate-500">
                      {formatDate(ms.startDate)} – {formatDate(ms.endDate)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-sm font-medium">{formatINR(ms.price)}</p>
                      {ms.dueAmount > 0 ? (
                        <p className="text-xs font-medium text-red-600">{formatINR(ms.dueAmount)} due</p>
                      ) : (
                        <p className="text-xs text-emerald-600">Paid in full</p>
                      )}
                    </div>
                    {ms.dueAmount > 0 && (
                      <CollectDueButton membershipId={ms.id} memberName={member.name} due={ms.dueAmount} />
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <Reveal delay={0.2} className="lg:col-span-3">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl bg-white p-6 shadow-card">
              <h2 className="font-semibold text-slate-900">Recent payments</h2>
              {member.payments.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">No payments yet.</p>
              ) : (
                <ul className="mt-4 divide-y divide-slate-100">
                  {member.payments.map((p) => (
                    <li key={p.id} className="flex items-center justify-between py-3">
                      <div>
                        <p className="text-sm font-medium">{formatINR(p.amount)}</p>
                        <p className="text-xs text-slate-500">
                          {formatDate(p.paidAt)} · {p.method}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-card">
              <h2 className="font-semibold text-slate-900">Recent visits</h2>
              {member.attendances.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">No check-ins yet.</p>
              ) : (
                <ul className="mt-4 divide-y divide-slate-100">
                  {member.attendances.map((a) => (
                    <li key={a.id} className="flex items-center gap-3 py-3 text-sm">
                      <CalendarCheck className="h-4 w-4 text-sky-500" />
                      <span className="font-medium">{formatDate(a.checkedInAt)}</span>
                      <span className="text-slate-500">{formatTime(a.checkedInAt)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </>
  );
}
