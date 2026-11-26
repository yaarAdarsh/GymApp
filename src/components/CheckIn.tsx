"use client";

import { useActionState, useEffect, useRef } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, ScanLine, Search, XCircle } from "lucide-react";
import { checkIn } from "@/actions/attendance";
import { SubmitButton, inputClass } from "./ui";
import { formatDate } from "@/lib/utils";
import type { CheckInResult } from "@/lib/types";

export function CheckIn() {
  const [state, action] = useActionState<CheckInResult, FormData>(checkIn, {});
  const inputRef = useRef<HTMLInputElement>(null);

  // Clear and refocus after a successful check-in so the desk can scan the next person.
  useEffect(() => {
    if (state.ok && inputRef.current) {
      inputRef.current.value = "";
      inputRef.current.focus();
    }
  }, [state]);

  const m = state.member;
  const expired = m && !state.ok;

  return (
    <div className="space-y-4">
      <form action={action} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            ref={inputRef}
            name="query"
            autoFocus
            autoComplete="off"
            placeholder="Phone number or name"
            className={`${inputClass} pl-9 py-3 text-base`}
          />
        </div>
        <SubmitButton className="px-5">
          <ScanLine className="h-4 w-4" />
          Check in
        </SubmitButton>
      </form>

      <AnimatePresence mode="wait">
        {state.error && (
          <motion.div
            key={"err" + state.error}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600 shadow-card"
          >
            <XCircle className="h-5 w-5 text-slate-400" />
            {state.error}
          </motion.div>
        )}

        {state.matches && (
          <motion.div
            key="matches"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-xl border border-slate-200 bg-white p-2 shadow-card"
          >
            <p className="px-3 py-2 text-sm text-slate-500">Several matches. Who is it?</p>
            {state.matches.map((match) => (
              <form key={match.id} action={action}>
                <input type="hidden" name="memberId" value={match.id} />
                <button className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition hover:bg-brand-50">
                  <span className="font-medium text-slate-900">{match.name}</span>
                  <span className="text-slate-500">{match.phone}</span>
                </button>
              </form>
            ))}
          </motion.div>
        )}

        {m && state.ok && (
          <motion.div
            key={"ok" + m.id + (state.already ? "a" : "")}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ type: "spring", stiffness: 360, damping: 24 }}
            className="flex items-center gap-4 rounded-xl border border-emerald-200 bg-emerald-50 p-5"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.1, type: "spring", stiffness: 500, damping: 18 }}
            >
              <CheckCircle2 className="h-10 w-10 text-emerald-600" />
            </motion.div>
            <div>
              <p className="text-lg font-semibold text-emerald-900">{m.name}</p>
              <p className="text-sm text-emerald-700">
                {state.already ? "Already checked in today" : "Checked in"}
                {m.daysLeft !== null && ` · ${m.daysLeft} day${m.daysLeft === 1 ? "" : "s"} left`}
              </p>
              {m.status === "expiring" && (
                <p className="mt-1 text-sm font-medium text-amber-700">Membership expires soon. Remind them to renew.</p>
              )}
            </div>
          </motion.div>
        )}

        {m && expired && (
          <motion.div
            key={"exp" + m.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: [0, -8, 8, -4, 4, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="flex items-center gap-4 rounded-xl border border-red-200 bg-red-50 p-5"
          >
            <XCircle className="h-10 w-10 shrink-0 text-red-600" />
            <div className="min-w-0 flex-1">
              <p className="text-lg font-semibold text-red-900">{m.name}</p>
              <p className="text-sm text-red-700">
                {m.endDate ? `Membership expired on ${formatDate(m.endDate)}` : "No active membership"}
              </p>
            </div>
            <Link
              href={`/members/${m.id}`}
              className="shrink-0 rounded-lg bg-red-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              Renew
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
