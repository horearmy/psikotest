import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import Link from "next/link";

export default async function ProfilePage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const [user, tenant] = await Promise.all([
    prisma.user.findUnique({ where: { id: session.id }, select: { id: true, name: true, username: true, email: true, role: true, tenantId: true, createdAt: true } }),
    session.tenantId ? prisma.tenant.findUnique({ where: { id: session.tenantId } }) : null,
  ]);

  if (!user) redirect("/login");

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="Profil Akun"
        subtitle={`Kelola identitas, tenant, dan akses • ${tenant?.name ?? "—"} • ${user.role}`}
        meta={
          <>
            <span className="rounded-full border border-green-200 bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">{tenant?.plan ?? "FREE"}</span>
            <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${tenant?.active ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-slate-200 bg-slate-100 text-slate-600"}`}>{tenant?.active ? "Aktif" : "Nonaktif"}</span>
          </>
        }
        actions={<Button asChild size="sm" variant="outline" className="rounded-full"><Link href="/dashboard">← Dashboard</Link></Button>}
      />

      <Card className="border-slate-200/80">
        <CardHeader><CardTitle className="text-base">Informasi Personal</CardTitle></CardHeader>
        <CardContent className="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <div className="text-xs text-slate-500">Nama</div>
            <div className="font-semibold">{user.name}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Username</div>
            <div className="font-mono font-semibold">{user.username}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Email</div>
            <div className="font-semibold">{user.email ?? "—"}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Role</div>
            <div className="inline-flex rounded-full bg-green-50 px-2.5 py-1 font-mono text-xs font-semibold text-green-700">{user.role}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Tenant</div>
            <div className="font-semibold">{tenant ? `${tenant.name} (${tenant.slug}) — ${tenant.plan}` : "No tenant (Superadmin)"}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Bergabung</div>
            <div className="font-semibold">{new Date(user.createdAt).toLocaleDateString("id-ID")}</div>
          </div>
        </CardContent>
      </Card>

      {tenant && (
        <Card className="border-slate-200/80">
          <CardHeader><CardTitle className="text-base">Informasi Tenant</CardTitle></CardHeader>
          <CardContent className="grid gap-3 text-xs sm:grid-cols-2">
            <div className="flex justify-between border-b py-2"><span className="text-slate-500">Nama</span><span className="font-semibold">{tenant.name}</span></div>
            <div className="flex justify-between border-b py-2"><span className="text-slate-500">Slug</span><span className="font-mono font-semibold">{tenant.slug}</span></div>
            <div className="flex justify-between border-b py-2"><span className="text-slate-500">Plan</span><span className="font-semibold">{tenant.plan}</span></div>
            <div className="flex justify-between border-b py-2"><span className="text-slate-500">Status</span><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${tenant.active ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>{tenant.active ? "Aktif" : "Nonaktif"}</span></div>
          </CardContent>
        </Card>
      )}

      <Card className="border-slate-200/80">
        <CardHeader><CardTitle className="text-base">Akses & Batasan</CardTitle></CardHeader>
        <CardContent className="text-xs leading-relaxed text-slate-600">
          {user.role === "PARTICIPANT" ? (
            <span>Akun <b>demo/PARTICIPANT</b> — akses terbatas: hanya <b>Tes Pauli</b>, <b>Laporan Pauli</b>, dan <b>Hasil Saya</b>. Tidak dapat mengelola tenant/billing. Hubungi ADMIN tenant untuk perluasan akses.</span>
          ) : (
            <span>Akun <b>{user.role}</b> — akses tenant penuh: monitoring sesi, hasil tenant, dan manajemen (jika ADMIN).</span>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
