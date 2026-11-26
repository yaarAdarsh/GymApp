"use client";

import { useActionState, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { renewMembership } from "@/actions/members";
import { Modal } from "./Modal";
import { Field, FormError, inputClass, PaymentMethodSelect, SubmitButton } from "./ui";
import { formatINR } from "@/lib/utils";
import type { ActionState } from "@/lib/types";

export type PlanOption = { id: string; name: string; price: number; durationDays: number };

export function RenewButton({
  memberId,
  plans,
  label = "Renew",
}: {
  memberId: string;
  plans: PlanOption[];
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [planId, setPlanId] = useState(plans[0]?.id ?? "");
  const [amount, setAmount] = useState(String(plans[0]?.price ?? 0));
  const [state, action] = useActionState<ActionState, FormData>(renewMembership, {});

  useEffect(() => {
    if (state.ok) setOpen(false);
  }, [state]);

  const onPlanChange = (id: string) => {
    setPlanId(id);
    const p = plans.find((x) => x.id === id);
    if (p) setAmount(String(p.price));
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-600 active:scale-[0.98]"
      >
        <RefreshCw className="h-4 w-4" />
        {label}
      </button>

      <Modal open={open} onClose={() => setOpen(false)} title="Renew membership">
        {plans.length === 0 ? (
          <p className="text-sm text-slate-600">Add an active plan first from the Plans page.</p>
        ) : (
          <form action={action} className="space-y-4">
            <input type="hidden" name="memberId" value={memberId} />
            <Field label="Plan">
              <select
                name="planId"
                value={planId}
                onChange={(e) => onPlanChange(e.target.value)}
                className={inputClass}
              >
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} · {p.durationDays} days · {formatINR(p.price)}
                  </option>
                ))}
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Amount paid (₹)" hint="Any balance stays as due">
                <input
                  name="amountPaid"
                  type="number"
                  min={0}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className={inputClass}
                />
              </Field>
              <Field label="Method">
                <PaymentMethodSelect />
              </Field>
            </div>
            <FormError message={state.error} />
            <SubmitButton className="w-full" pendingText="Renewing…">
              Renew membership
            </SubmitButton>
          </form>
        )}
      </Modal>
    </>
  );
}
