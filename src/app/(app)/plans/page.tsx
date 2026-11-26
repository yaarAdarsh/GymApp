import { Archive, RotateCcw } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { togglePlan } from "@/actions/plans";
import { cn, formatINR } from "@/lib/utils";
import { PageHeader } from "@/components/PageHeader";
import { Reveal, RevealRow } from "@/components/motion";
import { PlanForm } from "@/components/PlanForm";

export const dynamic = "force-dynamic";

export default async function PlansPage() {
  const user = await requireUser();

  const plans = await prisma.plan.findMany({
    where: { gymId: user.gymId },
    orderBy: [{ active: "desc" }, { durationDays: "asc" }],
    include: { _count: { select: { memberships: true } } },
  });

  return (
    <>
      <PageHeader title="Plans" subtitle="The membership options you offer. Prices are in ₹." />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="overflow-hidden rounded-2xl bg-white shadow-card">
            {plans.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-500">No plans yet. Add your first one.</p>
            ) : (
              plans.map((p, i) => (
                <RevealRow
                  key={p.id}
                  index={i}
                  className="flex items-center justify-between gap-4 border-b border-slate-100 px-6 py-4 last:border-0"
                >
                  <div className={cn(!p.active && "opacity-50")}>
                    <p className="font-medium text-slate-900">
                      {p.name}
                      {!p.active && (
                        <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                          Archived
                        </span>
                      )}
                    </p>
                    <p className="text-sm text-slate-500">
                      {p.durationDays} days · {p._count.memberships} purchase
                      {p._count.memberships === 1 ? "" : "s"}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={cn("text-lg font-semibold", !p.active && "opacity-50")}>
                      {formatINR(p.price)}
                    </span>
                    <form action={togglePlan.bind(null, p.id)}>
                      <button
                        title={p.active ? "Archive plan" : "Restore plan"}
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                      >
                        {p.active ? <Archive className="h-4 w-4" /> : <RotateCcw className="h-4 w-4" />}
                      </button>
                    </form>
                  </div>
                </RevealRow>
              ))
            )}
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Archiving a plan hides it from new sign-ups and renewals. Existing members keep their membership.
          </p>
        </div>

        <Reveal delay={0.1}>
          <div className="rounded-2xl bg-white p-6 shadow-card">
            <h2 className="mb-4 font-semibold text-slate-900">New plan</h2>
            <PlanForm />
          </div>
        </Reveal>
      </div>
    </>
  );
}
