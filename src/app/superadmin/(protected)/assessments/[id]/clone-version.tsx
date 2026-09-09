"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function CloneVersionButton({ assessmentId, sourceVersionId }: { assessmentId: string; sourceVersionId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  async function clone() {
    setLoading(true);
    setError("");
    const csrf = document.cookie.split("; ").find((s) => s.trim().startsWith("csrf_token="))?.split("=")[1] ?? "";
    try {
      const res = await fetch(`/api/v1/superadmin/assessments/${assessmentId}/versions`, { method: "POST", headers: { "Content-Type": "application/json", "x-csrf-token": csrf }, body: JSON.stringify({ sourceVersionId }) });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Gagal membuat draft"); return; }
      router.refresh();
    } catch { setError("Error jaringan"); } finally { setLoading(false); }
  }
  return <div><Button onClick={() => void clone()} disabled={loading}>{loading ? "Membuat Draft..." : "Clone ke Draft Baru"}</Button>{error && <p className="mt-2 text-xs text-red-600">{error}</p>}</div>;
}
