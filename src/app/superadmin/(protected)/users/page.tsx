import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function UsersPage() {
  const users = await prisma.user.findMany({ orderBy: { createdAt: "desc" }, take: 50, include: { tenant: true } });

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold">Users</h1><p className="text-sm text-slate-500">50 user terbaru lintas tenant</p></div>
      <Card>
        <CardHeader><CardTitle>Users</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-slate-500"><tr><th className="py-2">User</th><th>Username</th><th>Role</th><th>Tenant</th><th>Created</th></tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-t">
                    <td>{u.name}</td>
                    <td className="text-xs">{u.username}</td>
                    <td><Badge variant={u.role === "SUPER_ADMIN" ? "default" : "secondary"}>{u.role}</Badge></td>
                    <td className="text-xs">{u.tenant?.slug ?? "-"}</td>
                    <td className="text-xs">{new Date(u.createdAt).toLocaleDateString("id-ID")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
