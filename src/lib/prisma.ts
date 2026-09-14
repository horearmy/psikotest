import { PrismaClient } from "@prisma/client";
import { AsyncLocalStorage } from "async_hooks";

const tenantStore = new AsyncLocalStorage<string | null>();

const TENANT_SCOPED = new Set(["User", "Assessment", "AssessmentSession", "AuditLog", "Organization", "ApiKey", "Order"]);
// Assessment bisa punya tenantId=null (global superadmin) → visible untuk semua tenant
// Model lain strict-match tenantId user
// Note: Result/Answer/Report/HumanReviewTask tidak punya tenantId langsung — isolasi via session.tenantId, cek manual di route
const GLOBAL_NULLABLE = new Set(["Assessment"]);

function tenantWhere(tenantId: string, model: string): Record<string, unknown> {
  if (GLOBAL_NULLABLE.has(model)) return { OR: [{ tenantId: null }, { tenantId }] };
  return { tenantId };
}

function createPrismaClient() {
  return new PrismaClient().$extends({
    query: {
      $allModels: {
        async findMany({ model, args, query }) {
          if (TENANT_SCOPED.has(model)) {
            const tenantId = tenantStore.getStore();
            if (tenantId) {
              if (args.where && typeof args.where === "object" && "OR" in (args.where as Record<string, unknown>)) {
                args.where = { AND: [tenantWhere(tenantId, model), args.where as Record<string, unknown>] } as unknown as typeof args.where;
              } else {
                args.where = { ...args.where, ...tenantWhere(tenantId, model) };
              }
            }
          }
          return query(args);
        },
        async findFirst({ model, args, query }) {
          if (TENANT_SCOPED.has(model)) {
            const tenantId = tenantStore.getStore();
            if (tenantId) {
              if (args.where && typeof args.where === "object" && "OR" in (args.where as Record<string, unknown>)) {
                args.where = { AND: [tenantWhere(tenantId, model), args.where as Record<string, unknown>] } as unknown as typeof args.where;
              } else {
                args.where = { ...args.where, ...tenantWhere(tenantId, model) };
              }
            }
          }
          return query(args);
        },
         async findUnique({ model, args, query }) {
           if (TENANT_SCOPED.has(model)) {
             const tenantId = tenantStore.getStore();
             if (tenantId && typeof args.where === "object" && args.where && !GLOBAL_NULLABLE.has(model)) {
               args.where = { ...args.where, tenantId };
             }
           }
           return query(args);
         },
         async findUniqueOrThrow({ model, args, query }) {
           if (TENANT_SCOPED.has(model)) {
             const tenantId = tenantStore.getStore();
             if (tenantId && typeof args.where === "object" && args.where && !GLOBAL_NULLABLE.has(model)) {
               args.where = { ...args.where, tenantId };
             }
           }
           return query(args);
         },
        async count({ model, args, query }) {
          if (TENANT_SCOPED.has(model)) {
            const tenantId = tenantStore.getStore();
            if (tenantId) {
              if (args.where && typeof args.where === "object" && "OR" in (args.where as Record<string, unknown>)) {
                args.where = { AND: [tenantWhere(tenantId, model), args.where as Record<string, unknown>] } as unknown as typeof args.where;
              } else {
                args.where = { ...args.where, ...tenantWhere(tenantId, model) };
              }
            }
          }
          return query(args);
        },
        async create({ model, args, query }) {
          if (TENANT_SCOPED.has(model)) {
            const tenantId = tenantStore.getStore();
            if (tenantId) {
              const data = args.data as Record<string, unknown>;
              if ("tenantId" in data && data.tenantId !== tenantId) {
                throw new Error("Tenant mismatch");
              }
              if (!("tenantId" in data)) {
                data.tenantId = tenantId;
              }
            }
          }
          return query(args);
        },
        async update({ model, args, query }) {
          if (TENANT_SCOPED.has(model)) {
            const tenantId = tenantStore.getStore();
            if (tenantId) {
              args.where = { ...args.where, tenantId };
            }
          }
          return query(args);
        },
        async updateMany({ model, args, query }) {
          if (TENANT_SCOPED.has(model)) {
            const tenantId = tenantStore.getStore();
            if (tenantId) {
              args.where = { ...args.where, tenantId };
            }
          }
          return query(args);
        },
        async delete({ model, args, query }) {
          if (TENANT_SCOPED.has(model)) {
            const tenantId = tenantStore.getStore();
            if (tenantId) {
              args.where = { ...args.where, tenantId };
            }
          }
          return query(args);
        },
        async deleteMany({ model, args, query }) {
          if (TENANT_SCOPED.has(model)) {
            const tenantId = tenantStore.getStore();
            if (tenantId) {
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
