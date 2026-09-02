"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: fd.get("username"), password: fd.get("password") }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Login gagal");
        return;
      }
      router.push("/dashboard");
    } catch {
      setError("Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }
  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#fcfcf9] p-4">
      <Card className="w-full max-w-sm">
        <CardHeader><CardTitle>Login</CardTitle><CardDescription>Masuk untuk melanjutkan asesmen</CardDescription></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <p className="text-sm text-red-600">{error}</p>}
            <Input name="username" placeholder="Username" required />
            <Input name="password" type="password" placeholder="Password" required />
            <Button type="submit" className="w-full" disabled={loading}>{loading ? "Loading..." : "Login"}</Button>
          </form>
        </CardContent>
      </Card>
      <a href="/superadmin/login" className="absolute bottom-4 right-5 text-xs text-slate-500 hover:text-slate-900">Portal Superadmin</a>
    </div>
  );
}
