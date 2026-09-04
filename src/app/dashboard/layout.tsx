import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { DashboardShell } from "./shell";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");
  return (
    <DashboardShell name={session.name} role={session.role} username={session.username}>
      {children}
    </DashboardShell>
  );
}
