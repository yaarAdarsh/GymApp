import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { PageHeader } from "@/components/PageHeader";
import { Reveal } from "@/components/motion";
import { MemberForm } from "@/components/MemberForm";

export const dynamic = "force-dynamic";

export default async function NewMemberPage() {
  const user = await requireUser();
  const plans = await prisma.plan.findMany({
    where: { gymId: user.gymId, active: true },
    orderBy: { durationDays: "asc" },
    select: { id: true, name: true, price: true, durationDays: true },
  });

  return (
    <>
      <PageHeader title="Add member" subtitle="Register a new member and take their first payment." />
      <Reveal delay={0.1} className="max-w-2xl">
        <div className="rounded-2xl bg-white p-6 shadow-card sm:p-8">
          <MemberForm plans={plans} />
        </div>
      </Reveal>
    </>
  );
}
