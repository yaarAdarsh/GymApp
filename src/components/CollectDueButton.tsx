"use client";

import { useActionState, useEffect, useState } from "react";
import { IndianRupee } from "lucide-react";
import { collectDue } from "@/actions/payments";
import { Modal } from "./Modal";
import { Field, FormError, inputClass, PaymentMethodSelect, SubmitButton } from "./ui";
import { formatINR } from "@/lib/utils";
import type { ActionState } from "@/lib/types";

export function CollectDueButton({
  membershipId,
  memberName,
  due,
}: {
  membershipId: string;
  memberName: string;
  due: number;
}) {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState<ActionState, FormData>(collectDue, {});

  useEffect(() => {
    if (state.ok) setOpen(false);
  }, [state]);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
      >
        <IndianRupee className="h-3.5 w-3.5" />
        Collect
      </button>

      <Modal open={open} onClose={() => setOpen(false)} title={`Collect from ${memberName}`}>
        <form action={action} className="space-y-4">
          <input type="hidden" name="membershipId" value={membershipId} />
          <p className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">
            Balance due: <span className="font-semibold text-slate-900">{formatINR(due)}</span>
          </p>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Amount (₹)">
              <input
                name="amount"
                type="number"
                min={1}
                max={due}
                defaultValue={due}
                className={inputClass}
              />
            </Field>
            <Field label="Method">
              <PaymentMethodSelect />
            </Field>
          </div>
          <FormError message={state.error} />
          <SubmitButton className="w-full" pendingText="Saving…">
            Record payment
          </SubmitButton>
        </form>
      </Modal>
    </>
  );
}
