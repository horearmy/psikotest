import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function ReportsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const isDemo = session.username === "demo";
  if (isDemo) {
    return (
      <div className="w-full space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Laporan</h1>
          <p className="text-sm text-slate-500">Mode Preview — akun demo</p>
        </div>
        <Card>
          <CardContent className="py-8 text-center">
            <div className="mx-auto max-w-md rounded-2xl border border-amber-200 bg-amber-50 p-6">
              <div className="text-sm font-bold text-amber-800">Preview — Akun Demo</div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">Akun demo hanya menampilkan <b>preview</b> laporan Pauli (data deterministik) dan tidak menyimpan hasil tes. Untuk menyimpan hasil & melihat laporan asesmen lain, gunakan akun terdaftar.</p>
              <div className="mt-4 flex justify-center gap-2">
                <Button asChild><Link href="/assessment/pauli/report?demo=1">Lihat Preview Pauli</Link></Button>
                <Button asChild variant="outline"><Link href="/assessment/pauli/session">Coba Tes</Link></Button>
              </div>
            </div>
          </CardContent>
        </Card>
        <div className="flex gap-2">
          <Button asChild variant="outline"><Link href="/dashboard">← Dashboard</Link></Button>
        </div>
      </div>
    );
  }

  const results = await prisma.result.findMany({
    where: { userId: session.id },
    include: { assessmentVersion: { include: { assessment: true } } },
    orderBy: { generatedAt: "desc" },
  });

  // Group by assessment
  const byAssessment = new Map<string, typeof results>();
  for (const r of results) {
    const key = r.assessmentVersion.assessment.code;
    const list = byAssessment.get(key);
    if (list) list.push(r);
    else byAssessment.set(key, [r]);
  }

  return (
    <div className="w-full space-y-6">
      <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-slate-900 via-violet-900 to-indigo-900 p-6 text-white">
        <div className="absolute -right-10 -top-10 h-[200px] w-[200px] rounded-full bg-white/10 blur-3xl" />
        <h1 className="text-2xl font-bold">Laporan — Enterprise</h1>
        <p className="text-sm text-violet-200">Semua tes yang sudah dijalankan — {results.length} laporan • {byAssessment.size} jenis asesmen • Export & verifikasi</p>
      </div>

      {results.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-slate-500">
            Belum ada tes yang dijalankan. <Link href="/assessment/pauli/session" className="text-violet-700 underline">Mulai Tes Pauli</Link> atau <Link href="/assessment" className="text-violet-700 underline">katalog asesmen</Link>.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {Array.from(byAssessment.entries()).map(([code, list]) => (
            <Card key={code}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>{list[0].assessmentVersion.assessment.name} <span className="font-mono text-xs text-slate-400">· {code}</span></span>
                  <span className="rounded-full bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700">{list.length} tes</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b bg-slate-50 text-slate-500">
                        <th className="px-3 py-2 text-left">#</th>
                        <th className="px-3 py-2 text-left">Tanggal</th>
                        <th className="px-3 py-2 text-left">Skor</th>
                        <th className="px-3 py-2 text-left">Kategori</th>
                        <th className="px-3 py-2 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {list.map((r, idx) => (
                        <tr key={r.id} className="border-b">
                          <td className="px-3 py-2 font-mono">{idx + 1}</td>
                          <td className="px-3 py-2">{new Date(r.generatedAt).toLocaleString("id-ID")}</td>
                          <td className="px-3 py-2 font-semibold">{r.rawScore?.toLocaleString("id-ID") ?? "-"} {r.derivedScore ? `/ ${r.derivedScore.toFixed(1)} mean` : ""}</td>
                          <td className="px-3 py-2"><span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs">{r.classification ?? "-"}</span></td>
                          <td className="px-3 py-2 text-right">
                            {code === "PAULI" ? (
                              <Link href={`/assessment/pauli/report?resultId=${r.id}`} className="rounded-full bg-violet-600 px-3 py-1 text-xs font-semibold text-white hover:bg-violet-700">Lihat Laporan</Link>
                            ) : (
                              <Link href={`/results/${r.id}`} className="rounded-full border px-3 py-1 text-xs hover:bg-slate-50">Detail</Link>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <Button asChild variant="outline"><Link href="/dashboard">← Dashboard</Link></Button>
        <Button asChild><Link href="/assessment/pauli/session">Tes Pauli Baru</Link></Button>
      </div>
    </div>
  );
}
