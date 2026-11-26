import { cn, type MemberStatus } from "@/lib/utils";

const STYLES: Record<MemberStatus, { label: string; className: string; dot: string }> = {
  active: { label: "Active", className: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
  expiring: { label: "Expiring soon", className: "bg-amber-50 text-amber-700", dot: "bg-amber-500" },
  expired: { label: "Expired", className: "bg-red-50 text-red-700", dot: "bg-red-500" },
  none: { label: "No plan", className: "bg-slate-100 text-slate-600", dot: "bg-slate-400" },
};

export function StatusBadge({ status }: { status: MemberStatus }) {
  const s = STYLES[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        s.className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", s.dot)} />
      {s.label}
    </span>
  );
}
