import Link from "next/link";
import { Dumbbell } from "lucide-react";
import { Reveal } from "./motion";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-ink-900 px-4 py-10">
      <Reveal className="w-full max-w-md">
        <Link href="/" className="mb-8 flex items-center justify-center gap-2.5 text-white">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500">
            <Dumbbell className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold">GymFlow</span>
        </Link>
        <div className="rounded-2xl bg-white p-8 shadow-2xl">
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
        <p className="mt-6 text-center text-sm text-slate-400">{footer}</p>
      </Reveal>
    </main>
  );
}
