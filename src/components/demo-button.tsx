"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function DemoButton({ variant = "default", size = "lg", className = "" }: { variant?: "default" | "outline" | "ghost"; size?: "default" | "sm" | "lg"; className?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  function getCsrf() {
    return document.cookie.split("; ").find((s) => s.trim().startsWith("csrf_token="))?.split("=")[1] ?? "";
  }
  async function go() {
    setLoading(true);
    try {
      const r = await fetch("/api/auth/demo", { method: "POST", headers: { "x-csrf-token": getCsrf() } });
      if (!r.ok) throw new Error();
      router.push("/dashboard");
      router.refresh();
    } catch {
      // fallback to login page
      router.push("/login");
    } finally {
      setLoading(false);
    }
  }
  return (
    <Button onClick={go} variant={variant as never} size={size as never} className={className} disabled={loading}>
      {loading ? "Memuat..." : "Coba Demo Tanpa Login"}
    </Button>
  );
}
