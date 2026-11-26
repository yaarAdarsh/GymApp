import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { BellRing, CalendarCheck, CreditCard, Dumbbell, Users } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { Reveal } from "@/components/motion";

const FEATURES = [
  { icon: Users, title: "Members & plans", text: "Profiles, plans and expiry dates for every member." },
  { icon: CreditCard, title: "Payments & dues", text: "Track what's paid, what's pending and collect in two taps." },
  { icon: CalendarCheck, title: "Fast check-in", text: "Type a phone number at the desk. Expired members are flagged instantly." },
  { icon: BellRing, title: "Renewal reminders", text: "One-tap WhatsApp reminders for members about to expire." },
];

export default async function Home() {
  const session = await getServerSession(authOptions);
  if (session?.user) redirect("/dashboard");

  return (
    <main className="min-h-screen bg-ink-900 text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500">
            <Dumbbell className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold">GymFlow</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm font-medium text-slate-300 hover:text-white">
            Sign in
          </Link>
          <Link
            href="/signup"
            className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            Get started
          </Link>
        </div>
      </div>

      <section className="mx-auto max-w-4xl px-6 pb-16 pt-20 text-center">
        <Reveal>
          <span className="inline-block rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium text-brand-300">
            Built for gym owners
          </span>
        </Reveal>
        <Reveal delay={0.08}>
          <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
            Stop chasing renewals.
            <br />
            <span className="text-brand-400">Run your gym.</span>
          </h1>
        </Reveal>
        <Reveal delay={0.16}>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-400">
            Members, payments, attendance and renewal reminders in one simple app. No spreadsheets, no
            missed expiries.
          </p>
        </Reveal>
        <Reveal delay={0.24}>
          <Link
            href="/signup"
            className="mt-10 inline-block rounded-xl bg-brand-500 px-8 py-3.5 text-base font-semibold text-white shadow-lg shadow-brand-500/20 transition hover:bg-brand-600 active:scale-[0.98]"
          >
            Set up your gym free
          </Link>
        </Reveal>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-6 pb-24 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map(({ icon: Icon, title, text }, i) => (
          <Reveal key={title} delay={0.3 + i * 0.07}>
            <div className="h-full rounded-2xl border border-white/10 bg-white/5 p-6">
              <Icon className="h-6 w-6 text-brand-400" />
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-1.5 text-sm text-slate-400">{text}</p>
            </div>
          </Reveal>
        ))}
      </section>
    </main>
  );
}
