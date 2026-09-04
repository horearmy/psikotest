import { getSession } from "@/lib/auth";
import { DashboardShell } from "@/app/dashboard/shell";

export default async function AssessmentLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession().catch(() => null);
  if (session) {
    return <DashboardShell name={session.name} role={session.role} username={session.username}>{children}</DashboardShell>;
  }
  return <>{children}</>;
}
