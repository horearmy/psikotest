import type { NextRequest} from "next/server";
import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-guard";
import { resolveInterpretation } from "@/lib/reference/pedoman";

// POST { domainCode, rawScore, category?, level? } → template probabilistik Sec 4.2-4.3
export const POST = requireAuth()(async (req: NextRequest) => {
  const { domainCode, rawScore, category, level = 2 } = await req.json();
  if (!domainCode || rawScore == null) return NextResponse.json({ error: "domainCode dan rawScore wajib" }, { status: 400 });
  if (![1, 2, 3].includes(level)) return NextResponse.json({ error: "level harus 1/2/3" }, { status: 400 });
  const res = await resolveInterpretation({ domainCode, rawScore: Number(rawScore), category, level });
  if (!res) return NextResponse.json({ error: "Domain/template tidak ditemukan" }, { status: 404 });
  return NextResponse.json(res);
});
