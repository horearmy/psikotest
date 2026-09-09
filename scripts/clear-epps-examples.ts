import { PrismaClient } from "@prisma/client";
const p = new PrismaClient();
(async () => {
const epps = await p.assessment.findFirst({ where: { code: "EPPS" } });
   if (!epps) { console.log("EPPS assessment not found"); process.exit(0); }
   const ver = await p.assessmentVersion.findFirst({ where: { assessmentId: epps.id, version: "1.0" } });
   if (!ver) { console.log("EPPS version 1.0 not found"); process.exit(0); }
   const sec = await p.assessmentSection.findFirst({ where: { versionId: ver.id } });
   if (!sec) { console.log("EPPS section not found"); process.exit(0); }
  console.log("before", JSON.stringify(sec?.examples).slice(0, 200));
  await p.assessmentSection.update({ where: { id: sec!.id }, data: { examples: [] as any } });
  console.log("cleared");
  process.exit(0);
})();
