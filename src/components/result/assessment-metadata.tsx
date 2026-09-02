import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function AssessmentMetadata({ data }: { data: { name: string; participant: string; idPeserta: string; instrument: string; tanggal: string; durasi: string; status: string } }) {
  return (
    <Card className="rounded-2xl">
      <CardHeader className="pb-2"><CardTitle className="text-sm">INFORMASI ASESMEN</CardTitle></CardHeader>
      <CardContent className="grid gap-2 text-sm">
        <div className="flex justify-between border-b py-2"><span className="text-slate-500">Nama</span><span className="font-medium">{data.participant}</span></div>
        <div className="flex justify-between border-b py-2"><span className="text-slate-500">ID Peserta</span><span className="font-mono text-xs">{data.idPeserta}</span></div>
        <div className="flex justify-between border-b py-2"><span className="text-slate-500">Instrumen</span><span className="font-medium">{data.instrument}</span></div>
        <div className="flex justify-between border-b py-2"><span className="text-slate-500">Tanggal</span><span>{data.tanggal}</span></div>
        <div className="flex justify-between border-b py-2"><span className="text-slate-500">Durasi</span><span>{data.durasi}</span></div>
        <div className="flex justify-between py-2"><span className="text-slate-500">Status</span><span>{data.status}</span></div>
      </CardContent>
    </Card>
  );
}
