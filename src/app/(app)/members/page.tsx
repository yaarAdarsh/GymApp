import Link from "next/link";
import { Plus, Search, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { cn, formatDate, memberStatus, type MemberStatus } from "@/lib/utils";
import { PageHeader } from "@/components/PageHeader";
import { RevealRow } from "@/components/motion";
import { StatusBadge } from "@/components/StatusBadge";

export const dynamic = "force-dynamic";

const FILTERS: { key: "all" | MemberStatus; label: string }[] = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "expiring", label: "Expiring" },
  { key: "expired", label: "Expired" },
];

export default async function MembersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; filter?: string }>;
}) {
  const user = await requireUser();
  const { q = "", filter = "all" } = await searchParams;
  const query = q.trim();

  const members = await prisma.member.findMany({
    where: {
      gymId: user.gymId,
      ...(query
        ? {
            OR: [
              { name: { contains: query, mode: "insensitive" } },
              { phone: { contains: query.replace(/\D/g, "") || "__none__" } },
            ],
          }
        : {}),
    },
    orderBy: { joinedAt: "desc" },
    include: { memberships: { orderBy: { endDate: "desc" }, take: 1, include: { plan: true } } },
  });

  const rows = members
    .map((m) => {
      const latest = m.memberships[0];
      return { ...m, latest, status: memberStatus(latest?.endDate) };
    })
    .filter((m) => filter === "all" || m.status === filter);

  const hrefFor = (f: string) => {
    const p = new URLSearchParams();
    if (query) p.set("q", query);
    if (f !== "all") p.set("filter", f);
    const s = p.toString();
    return s ? `/members?${s}` : "/members";
  };

  return (
    <>
      <PageHeader
        title="Members"
        subtitle={`${members.length} member${members.length === 1 ? "" : "s"} in total`}
        action={
          <Link
            href="/members/new"
            className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-600 active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" />
            Add member
          </Link>
        }
      />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <form className="relative sm:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            name="q"
            defaultValue={query}
            placeholder="Search name or phone"
            className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10"
          />
          {filter !== "all" && <input type="hidden" name="filter" value={filter} />}
        </form>

        <div className="flex gap-1 rounded-lg bg-slate-200/60 p-1">
          {FILTERS.map((f) => (
            <Link
              key={f.key}
              href={hrefFor(f.key)}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm font-medium transition",
                filter === f.key ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
              )}
            >
              {f.label}
            </Link>
          ))}
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-2xl bg-white p-12 text-center shadow-card">
          <Users className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 font-medium text-slate-900">No members found</p>
          <p className="mt-1 text-sm text-slate-500">
            {members.length === 0 ? "Add your first member to get started." : "Try a different search or filter."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl bg-white shadow-card">
          <div className="hidden grid-cols-12 gap-4 border-b border-slate-100 px-6 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 md:grid">
            <div className="col-span-4">Member</div>
            <div className="col-span-3">Plan</div>
            <div className="col-span-3">Expires</div>
            <div className="col-span-2">Status</div>
          </div>
          {rows.map((m, i) => (
            <RevealRow key={m.id} index={i} className="border-b border-slate-100 last:border-0">
              <Link
                href={`/members/${m.id}`}
                className="grid grid-cols-2 items-center gap-x-4 gap-y-1 px-6 py-4 transition hover:bg-slate-50 md:grid-cols-12"
              >
                <div className="col-span-2 md:col-span-4">
                  <p className="font-medium text-slate-900">{m.name}</p>
                  <p className="text-sm text-slate-500">{m.phone}</p>
                </div>
                <div className="text-sm text-slate-700 md:col-span-3">{m.latest?.plan.name ?? "–"}</div>
                <div className="text-sm text-slate-700 md:col-span-3">
                  {m.latest ? formatDate(m.latest.endDate) : "–"}
                </div>
                <div className="md:col-span-2">
                  <StatusBadge status={m.status} />
                </div>
              </Link>
            </RevealRow>
          ))}
        </div>
      )}
    </>
  );
}
