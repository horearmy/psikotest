"use client";

import { Button } from "@/components/ui/button";
import { Share2, Link as LinkIcon, FileDown } from "lucide-react";

export function ShareResult({ resultId, title }: { resultId: string; title: string }) {
  const url = typeof window !== "undefined" ? `${window.location.origin}/results/${resultId}` : "";

  async function share(platform: "wa" | "copy") {
    if (platform === "copy") {
      await navigator.clipboard.writeText(url);
      alert("Link disalin!");
      return;
    }
    if (platform === "wa") {
      window.open(`https://wa.me/?text=${encodeURIComponent(`${title} — ${url}`)}`, "_blank");
    }
  }

  async function downloadPdf() {
    const res = await fetch("/api/v1/reports", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ resultId }) });
    if (!res.ok) { alert("Gagal download PDF"); return; }
    const blob = await res.blob();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `report-${resultId}.pdf`;
    a.click();
  }

  return (
    <div className="rounded-2xl border border-violet-100 bg-white p-4">
      <div className="flex items-center gap-2 text-sm font-semibold"><Share2 className="h-4 w-4" /> Bagikan Hasil</div>
      <p className="mt-1 text-xs text-slate-500">Bagikan ringkasan, bukan jawaban item atau data sensitif.</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button onClick={() => void share("wa")} variant="outline" className="rounded-full"><Share2 className="mr-1 h-4 w-4" /> WhatsApp</Button>
        <Button onClick={() => void share("copy")} variant="outline" className="rounded-full"><LinkIcon className="mr-1 h-4 w-4" /> Salin Link</Button>
      </div>
      <Button onClick={() => void downloadPdf()} className="mt-2 w-full rounded-full"><FileDown className="mr-1 h-4 w-4" /> Download PDF</Button>
    </div>
  );
}
