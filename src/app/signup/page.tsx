"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { Loader2 } from "lucide-react";
import { registerGym } from "@/actions/auth";
import { AuthShell } from "@/components/AuthShell";
import { Field, FormError, inputClass } from "@/components/ui";

export default function SignupPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));

    const result = await registerGym({
      gymName: String(form.get("gymName")),
      name: String(form.get("name")),
      email,
      password,
    });
    if (result.error) {
      setError(result.error);
      setLoading(false);
      return;
    }

    const res = await signIn("credentials", { email, password, redirect: false });
    if (res?.error) {
      setError("Account created, but sign-in failed. Please sign in manually.");
      setLoading(false);
      return;
    }
    window.location.href = "/dashboard";
  }

  return (
    <AuthShell
      title="Set up your gym"
      subtitle="Create your account. It takes a minute."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-brand-400 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Gym name">
          <input name="gymName" required placeholder="Iron Paradise Fitness" className={inputClass} />
        </Field>
        <Field label="Your name">
          <input name="name" required autoComplete="name" className={inputClass} />
        </Field>
        <Field label="Email">
          <input name="email" type="email" required autoComplete="email" className={inputClass} />
        </Field>
        <Field label="Password" hint="At least 8 characters">
          <input
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            className={inputClass}
          />
        </Field>
        <FormError message={error} />
        <button
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600 active:scale-[0.98] disabled:opacity-60"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Create gym
        </button>
      </form>
    </AuthShell>
  );
}
