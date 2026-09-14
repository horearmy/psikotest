import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { ReviewTaskList } from "./review-task-list";

export default async function AdminReviewTasksPage() {
  const session = await getSession();
  if (!session || !["ADMIN", "MANAGER", "SUPER_ADMIN"].includes(session.role)) redirect("/login");
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Review Task Manual</h1>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">TEXT / GE</Badge>
            <Link href="/admin/assessments" className="text-sm text-slate-500 underline">← Assessment Builder</Link>
          </div>
        </div>
        <div className="mt-6">
          <ReviewTaskList />
        </div>
      </main>
    </div>
  );
}