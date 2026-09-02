"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

function getCsrf() {
  return document.cookie.split("; ").find((s) => s.trim().startsWith("csrf_token="))?.split("=")[1] ?? "";
}

export function VersionActions({ assessmentId, versionId, status }: { assessmentId: string; versionId: string; status: string }) {
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  async function updateStatus(newStatus: string) {
    setLoading(true);
    setMsg("");
    const res = await fetch(`/api/v1/superadmin/assessments/${assessmentId}/versions/${versionId}/publish`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-csrf-token": getCsrf() },
      body: JSON.stringify({ status: newStatus }),
    });
    // For status transitions other than publish, use reviews API
    if (newStatus === "REVIEW" || newStatus === "APPROVED") {
      const r = await fetch(`/api/v1/admin/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-csrf-token": getCsrf() },
        body: JSON.stringify({ versionId, decision: newStatus === "REVIEW" ? "REVISION_REQUESTED" : "APPROVED", comments: `Status change to ${newStatus}` }),
      });
      const d = await r.json();
      if (!r.ok) { setMsg(d.error); setLoading(false); return; }
      window.location.reload();
      return;
    }
    const data = await res.json();
    if (!res.ok) setMsg(data.error);
    else window.location.reload();
    setLoading(false);
  }

  async function publish() {
    setLoading(true);
    setMsg("");
    const res = await fetch(`/api/v1/superadmin/assessments/${assessmentId}/versions/${versionId}/publish`, {
      method: "POST",
      headers: { "x-csrf-token": getCsrf() },
    });
    const data = await res.json();
    if (!res.ok) setMsg(data.error);
    else window.location.reload();
    setLoading(false);
  }

  async function archive() {
    setLoading(true);
    setMsg("");
    const res = await fetch(`/api/v1/superadmin/assessments/${assessmentId}/versions/${versionId}/publish`, {
      method: "DELETE",
      headers: { "x-csrf-token": getCsrf() },
    });
    const data = await res.json();
    if (!res.ok) setMsg(data.error);
    else window.location.reload();
    setLoading(false);
  }

  return (
    <div className="flex flex-wrap gap-2">
      {status === "DRAFT" && <Button size="sm" onClick={() => updateStatus("REVIEW")} disabled={loading}>Submit for Review</Button>}
      {status === "REVIEW" && <Button size="sm" onClick={() => updateStatus("APPROVED")} disabled={loading}>Approve</Button>}
      {status === "APPROVED" && <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={publish} disabled={loading}>Publish</Button>}
      {status !== "PUBLISHED" && status !== "ARCHIVED" && <Button size="sm" variant="outline" onClick={archive} disabled={loading}>Archive</Button>}
      {status === "PUBLISHED" && <span className="text-xs text-emerald-600 font-medium">● Published (immutable)</span>}
      {msg && <span className="text-xs text-red-600">{msg}</span>}
    </div>
  );
}
