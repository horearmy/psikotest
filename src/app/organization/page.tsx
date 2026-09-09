import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/app/dashboard/shell";

export default async function OrganizationPage() {
  const session = await getSession().catch(() => null);
  if (session?.username === "demo") redirect("/dashboard");
  if (session && !["ADMIN", "MANAGER", "SUPER_ADMIN"].includes(session.role)) redirect("/dashboard");
  if (!session) redirect("/login");
  const { prisma } = await import("@/lib/prisma");
  const tenant = session.tenantId ? await prisma.tenant.findUnique({ where: { id: session.tenantId } }) : null;
  const members = session.tenantId ? await prisma.user.findMany({ where: { tenantId: session.tenantId }, select: { id: true, name: true, username: true, email: true, role: true } }) : [];
  const apiKeys = session.tenantId ? await prisma.apiKey.findMany({ where: { tenantId: session.tenantId }, select: { id: true, name: true, scopes: true, active: true, createdAt: true } }) : [];
  return (
    <DashboardShell name={session.name} role={session.role} username={session.username}>
      <div className="w-full space-y-6">
        <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-slate-900 via-violet-900 to-indigo-900 p-6 text-white sm:p-8">
          <div className="absolute -right-10 -top-10 h-[240px] w-[240px] rounded-full bg-white/10 blur-3xl" />
          <h1 className="text-2xl font-bold tracking-tight">Tenant {tenant?.name ?? "—"} — Enterprise</h1>
          <p className="mt-1 text-sm text-violet-200">Kelola anggota, API key, dan plan — self-service untuk ADMIN • {tenant?.slug ?? "-"} • Plan {tenant?.plan ?? "-"}</p>
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">● {tenant?.active ? "Aktif" : "Nonaktif"}</span>
            <span className="rounded-full bg-white px-2.5 py-1 font-medium text-violet-700">{tenant?.plan ?? "-"}</span>
            <span className="rounded-full bg-white/10 px-2.5 py-1 backdrop-blur">{members.length} anggota • {apiKeys.length} API key</span>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <Card className="border-0 bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg">
            <CardContent className="p-5">
              <div className="text-xs text-violet-200">Plan</div>
              <div className="text-2xl font-bold">{tenant?.plan ?? "-"}</div>
              <div className="text-xs text-violet-200">Upgrade via POST /api/v1/tenants/me</div>
            </CardContent>
          </Card>
          <Card className="border-violet-100 shadow-sm">
            <CardContent className="p-5">
              <div className="text-xs text-slate-500">Anggota</div>
              <div className="text-2xl font-bold">{members.length}</div>
              <div className="text-xs text-slate-500">Undang via email + role</div>
            </CardContent>
          </Card>
          <Card className="border-blue-100 shadow-sm">
            <CardContent className="p-5">
              <div className="text-xs text-slate-500">API Keys</div>
              <div className="text-2xl font-bold">{apiKeys.length}</div>
              <div className="text-xs text-slate-500">x-api-key untuk integrasi</div>
            </CardContent>
          </Card>
        </div>

        <Card className="mt-6">
          <CardHeader><CardTitle>Anggota Tenant</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            {members.map((m) => <div key={m.id} className="flex justify-between border-b py-2"><span>{m.name} ({m.username}) · {m.role}</span><span className="text-slate-500">{m.email ?? "-"}</span></div>)}
            <div className="pt-2 text-xs text-slate-500">Invite via POST /api/v1/organizations/[id]/members {"{email, role}"} — butuh ADMIN/MANAGER</div>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader><CardTitle>API Keys (x-api-key)</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            {apiKeys.length === 0 && <div className="text-slate-500">Belum ada key — buat via POST /api/v1/api-keys {"{name, scopes}"}</div>}
            {apiKeys.map((k) => <div key={k.id} className="flex justify-between border-b py-2"><span>{k.name} · {k.scopes.join(",") || "-"}</span><span className={k.active ? "text-emerald-600" : "text-red-600"}>{k.active ? "aktif" : "revoked"}</span></div>)}
            <div className="pt-2 text-xs text-slate-500">Gunakan header <code>x-api-key: psk_...</code> — middleware akan map ke tenantId + scopes</div>
          </CardContent>
        </Card>

        <div className="mt-6 flex gap-2">
          <Button asChild><Link href="/admin/assessments">Ke Admin Builder</Link></Button>
          <Button asChild variant="outline"><Link href="/dashboard">Dasbor</Link></Button>
        </div>
      </div>
    </DashboardShell>
  );
}
