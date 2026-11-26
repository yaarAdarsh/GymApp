"use client";

import { motion } from "framer-motion";
import { formatINR } from "@/lib/utils";

export function RevenueChart({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="flex h-48 items-end gap-3">
      {data.map((d, i) => {
        const pct = (d.value / max) * 100;
        return (
          <div key={d.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
            <span className="text-[11px] font-medium text-slate-500">
              {d.value > 0 ? formatINR(d.value) : "–"}
            </span>
            <motion.div
              className="w-full rounded-t-lg bg-gradient-to-t from-brand-600 to-brand-400"
              initial={{ height: 0 }}
              animate={{ height: `${Math.max(pct, d.value > 0 ? 4 : 1)}%` }}
              transition={{ duration: 0.7, delay: 0.1 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
            />
            <span className="text-xs text-slate-500">{d.label}</span>
          </div>
        );
      })}
    </div>
  );
}
