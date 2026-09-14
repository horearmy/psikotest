"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

function getCsrf() {
  return document.cookie.split("; ").find((s) => s.trim().startsWith("csrf_token="))?.split("=")[1] ?? "";
}

export function DownloadPdfButton({ resultId, label = "Unduh PDF", variant = "default" as "default" | "outline", className = "" }: { resultId: string; label?: string; variant?: "default" | "outline"; className?: string }) {
  const [loading, setLoading] = useState(false);

  async function handleDownload(e: React.MouseEvent) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/v1/results/${resultId}/export?format=pdf`, {
        headers: { "x-csrf-token": getCsrf() },
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err.error || `Gagal export (${res.status})`);
        return;
      }
      const blob = await res.blob();
      const disposition = res.headers.get("Content-Disposition") || "";
      const match = disposition.match(/filename="?([^"]+)"?/);
      const filename = match ? match[1] : `${resultId}.pdf`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      onClick={(e) => { void handleDownload(e); }}
      disabled={loading}
      variant={variant === "outline" ? "outline" : "default"}
      className={`rounded-full ${variant === "default" ? "bg-green-600 hover:bg-green-700 text-white" : ""} ${className}`}
    >
      <Download className="mr-1 h-3 w-3" /> {loading ? "Menyiapkan PDF..." : label}
    </Button>
  );
}

export function DownloadPdfLink({ resultId, className, children }: { resultId: string; className?: string; children: React.ReactNode }) {
  const [loading, setLoading] = useState(false);

  async function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/v1/results/${resultId}/export?format=pdf`, {
        headers: { "x-csrf-token": getCsrf() },
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err.error || `Gagal export (${res.status})`);
        return;
      }
      const blob = await res.blob();
      const disposition = res.headers.get("Content-Disposition") || "";
      const match = disposition.match(/filename="?([^"]+)"?/);
      const filename = match ? match[1] : `${resultId}.pdf`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <a href={`/api/v1/results/${resultId}/export`} onClick={(e) => { void handleClick(e); }} className={className}>
      {children} {loading && "…"}
    </a>
  );
}
