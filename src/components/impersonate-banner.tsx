"use client";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export function ImpersonateBanner() {
  const router = useRouter();
  const tenant = useMemo(() => {
    if (typeof document === "undefined") return null;
    const m = document.cookie.split("; ").find((s) => s.startsWith("impersonate_tenant="));
    if (m) return decodeURIComponent(m.split("=")[1]);
    const imp = document.cookie.split("; ").find((s) => s.startsWith("impersonate="));
    if (imp) return "tenant";
    return null;
  }, []);
  if (!tenant) return null;
  async function exit() {
    const csrf =
      document.cookie.split("; ").find((s) => s.trim().startsWith("csrf_token="))?.split("=")[1] ??
      "";
    await fetch("/api/v1/superadmin/impersonate/exit", {
      method: "POST",
      headers: { "x-csrf-token": csrf, "Content-Type": "application/json" },
    });
    router.push("/superadmin/tenants");
  }
  return (
    <div className="sticky top-0 z-50 flex items-center justify-between bg-amber-500 px-4 py-2 text-sm text-white">
      <span>Anda sedang impersonate tenant <b>{tenant}</b> — aksi dicatat audit</span>
      <Button size="sm" variant="outline" className="border-white bg-white text-amber-700 hover:bg-amber-50" onClick={() => void exit()}>Keluar</Button>
    </div>
  );
}
