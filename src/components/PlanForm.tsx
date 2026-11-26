"use client";

import { useActionState, useEffect, useRef } from "react";
import { Plus } from "lucide-react";
import { createPlan } from "@/actions/plans";
import { Field, FormError, inputClass, SubmitButton } from "./ui";
import type { ActionState } from "@/lib/types";

export function PlanForm() {
  const [state, action] = useActionState<ActionState, FormData>(createPlan, {});
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={action} className="space-y-4">
      <Field label="Plan name">
        <input name="name" required placeholder="e.g. Monthly" className={inputClass} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Duration (days)">
          <input name="durationDays" type="number" min={1} required placeholder="30" className={inputClass} />
        </Field>
        <Field label="Price (₹)">
          <input name="price" type="number" min={0} required placeholder="1000" className={inputClass} />
        </Field>
      </div>
      <FormError message={state.error} />
      {state.ok && <p className="text-sm font-medium text-emerald-600">{state.message}</p>}
      <SubmitButton className="w-full" pendingText="Adding…">
        <Plus className="h-4 w-4" />
        Add plan
      </SubmitButton>
    </form>
  );
}
