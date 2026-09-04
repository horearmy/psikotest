import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-guard";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export const POST = requireAuth("SUPER_ADMIN")(async (req) => {
  const form = await req.formData();
  const file = form.get("file") as File | null;
  if (!file) return NextResponse.json({ error: "file wajib" }, { status: 400 });
  if (!file.type.startsWith("image/")) return NextResponse.json({ error: "hanya image/*" }, { status: 400 });
  if (file.size > 5 * 1024 * 1024) return NextResponse.json({ error: "max 5MB" }, { status: 400 });

  const bytes = Buffer.from(await file.arrayBuffer());
  const ext = path.extname(file.name) || (file.type === "image/png" ? ".png" : file.type === "image/jpeg" ? ".jpg" : ".svg".includes(file.type) ? ".svg" : ".png");
  const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const key = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}-${safe || "upload" + ext}`;
  const dir = path.join(process.cwd(), "public", "uploads", "ist");
  await mkdir(dir, { recursive: true });
  const full = path.join(dir, key);
  await writeFile(full, bytes);
  const url = `/uploads/ist/${key}`;
  return NextResponse.json({ url, key, size: file.size });
});
