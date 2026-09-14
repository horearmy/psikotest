import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-guard";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export const POST = requireAuth("SUPER_ADMIN")(async (req) => {
  const form = await req.formData();
  const file = form.get("file") as File | null;
  if (!file) return NextResponse.json({ error: "file wajib" }, { status: 400 });
  const allowed = new Set(["image/png", "image/jpeg", "image/webp"]);
  if (!allowed.has(file.type)) return NextResponse.json({ error: "hanya png/jpeg/webp (svg ditolak cegah XSS)" }, { status: 400 });
  if (file.size > 5 * 1024 * 1024) return NextResponse.json({ error: "max 5MB" }, { status: 400 });

  const bytes = Buffer.from(await file.arrayBuffer());
  // magic bytes check — PNG (89 50 4E 47), JPEG (FF D8 FF), WEBP (RIFF....WEBP at 8)
  const isPng = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isWebp = bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 && bytes.length >= 12 && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
  if (!isPng && !isJpeg && !isWebp) return NextResponse.json({ error: "file bukan gambar valid" }, { status: 400 });

  const extMap: Record<string, string> = { "image/png": ".png", "image/jpeg": ".jpg", "image/webp": ".webp" };
  const ext = extMap[file.type] ?? ".png";
  const { randomUUID } = await import("crypto");
  const key = `${Date.now()}-${randomUUID().slice(0, 8)}${ext}`;
  const dir = path.join(process.cwd(), "public", "uploads", "ist");
  await mkdir(dir, { recursive: true });
  const full = path.join(dir, key);
  await writeFile(full, bytes);
  const url = `/uploads/ist/${key}`;
  return NextResponse.json({ url, key, size: file.size });
});
