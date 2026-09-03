import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const SYSTEM_PROMPT = `Anda adalah asisten analisis psikometri yang membantu membaca dan menginterpretasikan hasil Grafik Kerja Pauli. Tugas Anda adalah: 1. Membaca seluruh informasi pada lembar Grafik Kerja Pauli. 2. Mengekstraksi data numerik dari tabel dan grafik. 3. Memeriksa konsistensi antara angka pada tabel, garis grafik, mean, serta indikator statistik. 4. Mengidentifikasi pola kerja peserta berdasarkan indikator yang tersedia. 5. Menyusun interpretasi yang objektif, hati-hati, dan berbasis data. 6. Tidak memberikan diagnosis klinis. 7. Tidak menyimpulkan sifat kepribadian secara absolut hanya dari satu alat tes. 8. Jika data gambar tidak terbaca, tandai sebagai "data tidak terbaca" dan jangan mengarang angka.`;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { imageBase64, manualData } = body;

    if (!imageBase64 && !manualData) {
      return NextResponse.json({ error: "Gambar/PDF atau data manual wajib" }, { status: 400 });
    }

    // Jika ada manualData (20 periode + identitas), langsung validasi dan buat analisis berbasis data
    if (manualData) {
      const validation = validateManualData(manualData);
      if (!validation.valid) {
        return NextResponse.json({ error: validation.error }, { status: 400 });
      }
      const analysis = generateAnalysis(manualData, "manual");
      const session = await getSession().catch(() => null);
      if (session) {
        await prisma.auditLog.create({
          data: {
            userId: session.id,
            action: "PAULI_ANALYSIS_CREATED",
            module: "PAULI",
            newData: JSON.stringify({ periods: manualData.periods, jumlah: manualData.jumlah }),
            tenantId: session.tenantId,
          },
        });
      }
      return NextResponse.json({ analysis, prompt: SYSTEM_PROMPT, status: "DRAFT", requiresReview: true });
    }

    // Jika imageBase64 ada — di prod akan OCR + vision, di sini mock ekstraksi
    // Untuk implementasi awal, kembalikan instruksi untuk isi manual jika OCR tidak tersedia
    return NextResponse.json({
      status: "NEEDS_MANUAL",
      message: "OCR belum aktif — silakan isi 20 periode secara manual atau unggah ulang dengan gambar yang jelas",
      prompt: SYSTEM_PROMPT,
      extracted: null,
    });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

function validateManualData(data: Record<string, unknown>) {
  const periods = data.periods as number[] | undefined;
  if (!periods || !Array.isArray(periods) || periods.length !== 20) {
    return { valid: false, error: "periods harus array 20 angka" };
  }
  for (let i = 0; i < periods.length; i++) {
    if (typeof periods[i] !== "number" || periods[i] < 0) return { valid: false, error: `Periode ${i + 1} tidak valid` };
  }
  if (data.jumlah !== undefined && typeof data.jumlah !== "number") return { valid: false, error: "jumlah harus number" };
  return { valid: true };
}

function generateAnalysis(data: Record<string, unknown>, source: string) {
  const periods = data.periods as number[];
  const jumlah = (data.jumlah as number) ?? periods.reduce((a, b) => a + b, 0);
  const mean = jumlah / periods.length;
  const sorted = [...periods].sort((a, b) => a - b);
  const min = sorted[0];
  const max = sorted[sorted.length - 1];
  const tinggi = max - min;
  const sd = Math.sqrt(periods.reduce((a, v) => a + Math.pow(v - mean, 2), 0) / periods.length);
  const simpangan = (sd / mean) * 100;
  const salah = (data.salah as number) ?? 0;
  const dibetulkan = (data.dibetulkan as number) ?? 0;
  const lq = data.lq as number | undefined;

  // Tentukan pola
  let pola: string = "Pola campuran";
  const first5 = periods.slice(0, 5).reduce((a, b) => a + b, 0) / 5;
  const last5 = periods.slice(-5).reduce((a, b) => a + b, 0) / 5;
  const slope = last5 - first5;
  const cv = simpangan;
  if (cv < 10 && Math.abs(slope) < 10) pola = "Stabil";
  else if (cv > 15) pola = "Fluktuatif";
  else if (slope > 10) pola = "Meningkat";
  else if (slope < -10) pola = "Menurun";

  return {
    source,
    identitas: {
      nama: data.nama ?? "[tidak terbaca]",
      nomor: data.nomor ?? "[tidak terbaca]",
      tanggal: data.tanggal ?? "[tidak terbaca]",
    },
    ringkasan: { jumlah, mean: Number(mean.toFixed(2)), lq, salah, dibetulkan, simpangan: Number(sd.toFixed(2)), simpanganPersen: Number(simpangan.toFixed(2)), tinggi, max, min },
    periods,
    pola,
    trend: slope > 5 ? "meningkat" : slope < -5 ? "menurun" : "stabil",
    fluktuasi: cv < 10 ? "kecil" : cv < 15 ? "sedang" : "besar",
    validasi: `Validasi data: ${periods.length === 20 ? "sesuai" : "ketidaksesuaian"} — mean ${mean.toFixed(2)} vs data periode, jumlah ${jumlah} vs sum periode ${periods.reduce((a, b) => a + b, 0)}`,
  };
}
