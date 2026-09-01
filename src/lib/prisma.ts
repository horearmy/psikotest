import { PrismaClient } from "@prisma/client";
import { AsyncLocalStorage } from "async_hooks";

const tenantStore = new AsyncLocalStorage<string | null>();

const TENANT_SCOPED = new Set(["User", "Assessment", "AssessmentSession", "AuditLog"]);

function createPrismaClient() {
  return new PrismaClient().$extends({
    query: {
      $allModels: {
        async findMany({ model, args, query }) {
          if (TENANT_SCOPED.has(model)) {
            const tenantId = tenantStore.getStore();
            if (tenantId && model !== "User") {
              args.where = { ...args.where, tenantId };
            }
          }
          return query(args);
        },
        async findFirst({ model, args, query }) {
          if (TENANT_SCOPED.has(model)) {
            const tenantId = tenantStore.getStore();
            if (tenantId && model !== "User") {
              args.where = { ...args.where, tenantId };
            }
          }
          return query(args);
        },
        async count({ model, args, query }) {
          if (TENANT_SCOPED.has(model)) {
            const tenantId = tenantStore.getStore();
            if (tenantId && model !== "User") {
              args.where = { ...args.where, tenantId };
            }
          }
          return query(args);
        },
        async create({ model, args, query }) {
          if (TENANT_SCOPED.has(model)) {
            const tenantId = tenantStore.getStore();
            if (tenantId && !("tenantId" in (args.data as Record<string, unknown>))) {
              (args.data as Record<string, unknown>).tenantId = tenantId;
            }
          }
          return query(args);
        },
        async update({ model, args, query }) {
          if (TENANT_SCOPED.has(model)) {
            const tenantId = tenantStore.getStore();
            if (tenantId && model !== "User") {
              args.where = { ...args.where, tenantId };
            }
          }
          return query(args);
        },
        async delete({ model, args, query }) {
          if (TENANT_SCOPED.has(model)) {
            const tenantId = tenantStore.getStore();
            if (tenantId && model !== "User") {
              args.where = { ...args.where, tenantId };
            }
          }
          return query(args);
        },
      },
    },
  });
}

const globalForPrisma = globalThis as unknown as {
  prisma: ReturnType<typeof createPrismaClient>;
};
export const prisma = globalForPrisma.prisma || createPrismaClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export function runWithTenant<T>(tenantId: string | null, fn: () => Promise<T>): Promise<T> {
  return tenantStore.run(tenantId, fn);
}

export { tenantStore };
