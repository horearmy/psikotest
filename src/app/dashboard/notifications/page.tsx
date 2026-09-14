import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/dashboard/page-header";
import { NotificationCenterClient } from "./notifications-client";

export default async function NotificationsPage({ searchParams }: { searchParams?: Promise<{ page?: string; type?: string; unread?: string }> }) {
  const session = await getSession();
  if (!session) redirect("/login");

  const sp = searchParams ? await searchParams : {};
  const page = Math.max(1, parseInt(sp.page || "1", 10) || 1);
  const take = 20;
  const skip = (page - 1) * take;

  const where: Record<string, unknown> = { userId: session.id };
  if (sp.unread === "true") where.read = false;
  if (sp.type) where.type = sp.type;

  const [data, total, unreadCount, byType] = await Promise.all([
    prisma.notification.findMany({ where: where as never, orderBy: { createdAt: "desc" }, take, skip }),
    prisma.notification.count({ where: where as never }),
    prisma.notification.count({ where: { userId: session.id, read: false } as never }),
    prisma.notification.groupBy({ by: ["type"], where: { userId: session.id } as never, _count: { id: true } }),
  ]);

  const typeCounts = Object.fromEntries(byType.map((b) => [b.type, b._count.id])) as Record<string, number>;

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="Pusat Notifikasi"
        subtitle="Semua notifikasi psikotest terpusat, dapat difilter & ditandai terbaca."
        meta={
          <>
            <span className="rounded-full border border-green-200 bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">{total} total</span>
            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700">{unreadCount} belum dibaca</span>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">Auto refresh 30s</span>
          </>
        }
      />

      <NotificationCenterClient initialData={JSON.parse(JSON.stringify(data))} initialTotal={total} initialPage={page} initialUnread={unreadCount} typeCounts={typeCounts} />
    </div>
  );
}
