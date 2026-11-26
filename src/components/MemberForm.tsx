"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { createMember } from "@/actions/members";
import { Field, FormError, inputClass, PaymentMethodSelect, SubmitButton } from "./ui";
import { formatINR } from "@/lib/utils";
import type { ActionState } from "@/lib/types";
import type { PlanOption } from "./RenewButton";

export function MemberForm({ plans }: { plans: PlanOption[] }) {
  const [state, action] = useActionState<ActionState, FormData>(createMember, {});
  const [planId, setPlanId] = useState(plans[0]?.id ?? "");
  const [amount, setAmount] = useState(String(plans[0]?.price ?? 0));

  if (plans.length === 0) {
    return (
      <p className="text-sm text-slate-600">
        You need at least one active plan before adding members.{" "}
        <Link href="/plans" className="font-medium text-brand-600 hover:underline">
          Create a plan
        </Link>
      </p>
    );
  }

  const onPlanChange = (id: string) => {
    setPlanId(id);
    const p = plans.find((x) => x.id === id);
    if (p) setAmount(String(p.price));
  };

  return (
    <form action={action} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name">
          <input name="name" required placeholder="Rahul Verma" className={inputClass} />
        </Field>
        <Field label="Mobile number" hint="Used for check-in and WhatsApp reminders">
          <input
            name="phone"
            type="tel"
            required
            inputMode="numeric"
            placeholder="98765 43210"
            className={inputClass}
          />
        </Field>
      </div>
      <Field label="Email (optional)">
        <input name="email" type="email" placeholder="rahul@example.com" className={inputClass} />
      </Field>

      <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
        <p className="mb-3 text-sm font-semibold text-slate-900">Membership & first payment</p>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-3">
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
          </div>
          <div className="sm:col-span-2">
            <Field label="Amount paid now (₹)" hint="Any balance is tracked as due">
              <input
                name="amountPaid"
                type="number"
                min={0}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className={inputClass}
              />
            </Field>
          </div>
          <Field label="Method">
            <PaymentMethodSelect />
          </Field>
        </div>
      </div>

      <FormError message={state.error} />

      <div className="flex items-center gap-3">
        <SubmitButton pendingText="Adding member…">Add member</SubmitButton>
        <Link href="/members" className="text-sm font-medium text-slate-500 hover:text-slate-700">
          Cancel
        </Link>
      </div>
    </form>
  );
}
