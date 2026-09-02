import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { SuperadminShell } from "./shell";

export default async function SuperadminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session || session.role !== "SUPER_ADMIN") redirect("/superadmin/login");
  return <SuperadminShell name={session.name}>{children}</SuperadminShell>;
}
