import { PrismaClient } from "@prisma/client";
const p = new PrismaClient();
async function main() {
  const cutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const freeTenants = await p.tenant.findMany({ where: { plan: "FREE" }, select: { id: true, slug: true } });
  const ids = freeTenants.map((t) => t.id);
  if (ids.length === 0) {
    console.log("no FREE tenants");
    return;
  }
  const oldSessions = await p.assessmentSession.findMany({ where: { tenantId: { in: ids }, startedAt: { lt: cutoff } }, select: { id: true } });
  console.log(`FREE tenants ${ids.length}, old sessions ${oldSessions.length} before ${cutoff.toISOString()}`);
  if (oldSessions.length === 0) {
    console.log("nothing to clean");
    return;
  }
  const sids = oldSessions.map((s) => s.id);
  const delAns = await p.answer.deleteMany({ where: { sessionId: { in: sids } } });
  const delResDim = await p.resultDimension.deleteMany({ where: { result: { sessionId: { in: sids } } } });
  const delRes = await p.result.deleteMany({ where: { sessionId: { in: sids } } });
  const delSess = await p.assessmentSession.deleteMany({ where: { id: { in: sids } } });
  console.log(`deleted answers ${delAns.count}, resultDims ${delResDim.count}, results ${delRes.count}, sessions ${delSess.count}`);
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
