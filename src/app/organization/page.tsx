import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";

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
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
        <h1 className="text-3xl font-bold">Tenant {tenant?.name ?? "—"}</h1>
        <p className="mt-1 text-sm text-slate-500">Kelola anggota, API key, dan plan — self-service untuk ADMIN.</p>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <Card><CardHeader><CardTitle className="text-sm">Plan</CardTitle></CardHeader><CardContent><div className="text-lg font-bold">{tenant?.plan ?? "-"}</div><div className="text-xs text-slate-500">Upgrade via POST /api/v1/tenants/me</div></CardContent></Card>
          <Card><CardHeader><CardTitle className="text-sm">Anggota</CardTitle></CardHeader><CardContent><div className="text-lg font-bold">{members.length}</div><div className="text-xs text-slate-500">Undang via email + role</div></CardContent></Card>
          <Card><CardHeader><CardTitle className="text-sm">API Keys</CardTitle></CardHeader><CardContent><div className="text-lg font-bold">{apiKeys.length}</div><div className="text-xs text-slate-500">x-api-key untuk integrasi</div></CardContent></Card>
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
          <Button asChild variant="outline"><Link href="/dashboard">Dashboard</Link></Button>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
