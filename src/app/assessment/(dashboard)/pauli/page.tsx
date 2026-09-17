import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PauliSummary } from "@/components/assessment/pauli/pauli-summary";
import { getSession } from "@/lib/auth";
import { isTrialTenant } from "@/lib/tenant-limits";

export default async function PauliPage({ searchParams }: { searchParams?: Promise<Record<string, string>> }) {
  const session = await getSession().catch(() => null);
  const params = searchParams ? await searchParams : {};
  const isDemo = params.demo === "1";
  const loggedIn = !!session;
  let plan: "FREE" | "PRO" | "ENTERPRISE" | null = null;
  let trial = false;
  if (session?.tenantId) {
    const { prisma } = await import("@/lib/prisma");
    const tenant = await prisma.tenant.findUnique({ where: { id: session.tenantId } });
    plan = (tenant?.plan as "FREE" | "PRO" | "ENTERPRISE" | null | undefined) ?? null;
    trial = isTrialTenant(tenant);
  }
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="w-full flex-1 px-4 py-8 sm:px-6">
        <PauliSummary loggedIn={loggedIn} plan={plan} trial={trial} isDemo={isDemo} />
      </main>
      <SiteFooter />
    </div>
  );
}