import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { prisma, runWithTenant } from "@/lib/prisma";

describe.sequential("tenant isolation", () => {
  let tenantA: string;
  let tenantB: string;
  let assessmentA: string;
  let assessmentB: string;
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  beforeAll(async () => {
    const a = await prisma.tenant.create({ data: { name: "Tenant A", slug: `tenant-a-${suffix}` } });
    const b = await prisma.tenant.create({ data: { name: "Tenant B", slug: `tenant-b-${suffix}` } });
    tenantA = a.id;
    tenantB = b.id;

    const cat = await prisma.assessmentCategory.findFirst();
    const assA = await prisma.assessment.create({
      data: { code: `TENA-${suffix}`, slug: `tena-${suffix}`, name: "Tenant A Assessment", domain: "OTHER", categoryId: cat?.id ?? null, tenantId: tenantA, status: "PUBLISHED" },
    });
    const assB = await prisma.assessment.create({
      data: { code: `TENB-${suffix}`, slug: `tenb-${suffix}`, name: "Tenant B Assessment", domain: "OTHER", categoryId: cat?.id ?? null, tenantId: tenantB, status: "PUBLISHED" },
    });
    assessmentA = assA.id;
    assessmentB = assB.id;
  });

  afterAll(async () => {
    await prisma.assessment.deleteMany({ where: { id: { in: [assessmentA, assessmentB] } } });
    await prisma.tenant.deleteMany({ where: { id: { in: [tenantA, tenantB] } } });
  });

  it("runWithTenant membatasi query Assessment ke tenant sendiri", async () => {
    const listA = await runWithTenant(tenantA, async () => prisma.assessment.findMany({ where: { status: "PUBLISHED" } }));
    const listB = await runWithTenant(tenantB, async () => prisma.assessment.findMany({ where: { status: "PUBLISHED" } }));
    expect(listA.some((a) => a.id === assessmentA)).toBe(true);
    expect(listA.some((a) => a.id === assessmentB)).toBe(false);
    expect(listB.some((a) => a.id === assessmentB)).toBe(true);
    expect(listB.some((a) => a.id === assessmentA)).toBe(false);
  });

  it("tanpa tenant context, semua assessment terlihat", async () => {
    const all = await prisma.assessment.findMany({ where: { id: { in: [assessmentA, assessmentB] } } });
    expect(all.length).toBe(2);
  });
});
