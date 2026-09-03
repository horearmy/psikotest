# PAULI SCORING & INTERPRETATION ENGINE
## Spesifikasi Lengkap Implementasi Tes Pauli — 60 Menit / 20 Interval × 3 Menit

**Status:** Implementation Ready — dengan norma/interpretasi formal dibuat configurable  
**Target:** aplikasi psikotes digital, modul scoring, analisis Pauligram, report engine  
**Bahasa implementasi contoh:** TypeScript  
**Durasi standar konfigurasi:** 60 menit  
**Interval:** 20  
**Durasi interval:** 3 menit

---

# 1. Tujuan

Dokumen ini mendefinisikan mesin pengolahan Tes Pauli yang mencakup:

1. struktur data mentah;
2. pembagian waktu 60 menit menjadi 20 interval;
3. scoring jumlah/prestasi;
4. scoring kesalahan;
5. scoring pembetulan;
6. scoring penyimpangan;
7. scoring tinggi;
8. penentuan titik puncak;
9. hasil awal;
10. penurunan awal;
11. rata-rata;
12. LQ;
13. analisis produktivitas;
14. analisis kecepatan;
15. analisis ketelitian;
16. analisis konsistensi;
17. analisis fluktuasi;
18. analisis ketahanan;
19. analisis irama kerja;
20. analisis grafik;
21. speed × accuracy;
22. rule engine;
23. normative engine;
24. interpretation engine;
25. report engine;
26. validasi data;
27. audit trail;
28. API dan struktur database;
29. QA dan Definition of Done.

> **Prinsip utama:** kalkulasi statistik dapat diotomatisasi, tetapi kategori normatif dan interpretasi psikologis formal harus menggunakan manual/norma yang sahih dan versi yang tercatat.

---

# 2. Aspek yang Dinilai

Bahan acuan yang tersedia menyebut aspek Pauli antara lain **ketelitian, kecepatan, ketekunan, daya tahan, produktivitas, keuletan, konsistensi, sikap terhadap tekanan, pengendalian emosi, sikap kerja, dan penyesuaian terhadap keadaan sekitar**. Aspek-aspek tersebut harus diperlakukan sebagai domain interpretasi, bukan sebagai diagnosis yang dapat disimpulkan dari satu angka saja.

Untuk implementasi aplikasi, aspek tersebut diterjemahkan menjadi indikator yang dapat dihitung:

| Aspek | Indikator teknis |
|---|---|
| Produktivitas | total prestasi, mean, output/interval |
| Kecepatan | prestasi per 3 menit |
| Ketelitian | jumlah salah, error rate |
| Pembetulan | jumlah pembetulan, correction rate |
| Konsistensi | SD, CV, variasi antarinterval |
| Ketahanan | early vs late performance |
| Ketekunan | keberlanjutan output sepanjang sesi |
| Irama kerja | pola naik-turun dan slope |
| Energi/tinggi | `max - min` |
| Puncak | interval dengan output maksimum |
| Penyimpangan | jarak grafik kerja terhadap garis perata |
| Adaptasi awal | hasil awal dan perubahan awal |
| Respons terhadap tuntutan | perubahan performa sepanjang waktu |

---

# 3. Struktur Tes

## 3.1 Konfigurasi standar

```json
{
  "testCode": "PAULI",
  "durationMinutes": 60,
  "intervalDurationMinutes": 3,
  "intervalCount": 20
}
```

Rumus:

```text
intervalCount = durationMinutes / intervalDurationMinutes
              = 60 / 3
              = 20
```

## 3.2 Timeline

| Interval | Mulai | Selesai |
|---:|---:|---:|
| 1 | 00:00 | 03:00 |
| 2 | 03:00 | 06:00 |
| 3 | 06:00 | 09:00 |
| 4 | 09:00 | 12:00 |
| 5 | 12:00 | 15:00 |
| 6 | 15:00 | 18:00 |
| 7 | 18:00 | 21:00 |
| 8 | 21:00 | 24:00 |
| 9 | 24:00 | 27:00 |
| 10 | 27:00 | 30:00 |
| 11 | 30:00 | 33:00 |
| 12 | 33:00 | 36:00 |
| 13 | 36:00 | 39:00 |
| 14 | 39:00 | 42:00 |
| 15 | 42:00 | 45:00 |
| 16 | 45:00 | 48:00 |
| 17 | 48:00 | 51:00 |
| 18 | 51:00 | 54:00 |
| 19 | 54:00 | 57:00 |
| 20 | 57:00 | 60:00 |

## 3.3 Timer

```text
elapsedSeconds = currentTime - sessionStartTime

intervalNumber =
    floor(elapsedSeconds / 180) + 1
```

Batas:

```text
1 <= intervalNumber <= 20
0 <= elapsedSeconds <= 3600
```

Pada:

```text
elapsedSeconds >= 3600
```

sesi berubah menjadi:

```text
COMPLETED
```

Tidak boleh dibuat interval ke-21.

---

# 4. Model Data Mentah

Aplikasi harus menyimpan data mentah sebelum scoring.

```typescript
interface PauliSession {
  id: string;
  participantId: string;

  testCode: "PAULI";

  durationMinutes: 60;
  intervalDurationMinutes: 3;
  intervalCount: 20;

  startedAt: string;
  completedAt?: string;

  status:
    | "IN_PROGRESS"
    | "COMPLETED"
    | "VALIDATION_FAILED"
    | "SCORED"
    | "ANALYZED"
    | "REPORTED";
}
```

---

# 5. Model Interval

```typescript
interface PauliInterval {
  sessionId: string;

  intervalNumber: number;

  startSecond: number;
  endSecond: number;

  performance?: number;

  wrong?: number;
  corrected?: number;

  missedAddition?: number;
  trenchCount?: number;

  deviationDistance?: number;

  peak?: boolean;
}
```

`undefined/null` berarti data tidak tersedia.

Jangan mengubah:

```text
null → 0
```

karena:

```text
null = tidak tersedia
0    = nilai benar-benar nol
```

---

# 6. Scoring Jumlah / Prestasi

## 6.1 Definisi

Jumlah/prestasi adalah output pekerjaan yang diperoleh selama pengerjaan.

Pada scoring manual, sumber yang tersedia menjelaskan bahwa kolom penuh dapat dihitung sebagai unit tertentu, lalu sisa bagian terakhir diperhitungkan. Parit/lajur terlewat dan penjumlahan yang terlewat dapat menjadi pengurang sesuai metode scoring yang digunakan.

Karena prosedur manual dapat berbeda antarversi/pedoman, gunakan konfigurasi scoring profile.

## 6.2 Formula generik

```text
prestasi =
    fullColumnCount × fullColumnValue
    + remainder
    - missedAddition
    - trenchPenalty
```

Jika:

```text
fullColumnValue = 50
trenchPenalty = 50
```

maka:

```text
prestasi =
    (fullColumnCount × 50)
    + remainder
    - missedAddition
    - (trenchCount × 50)
```

## 6.3 Per interval

```text
P1, P2, ... P20
```

Setiap `Pi` adalah output pada interval 3 menit.

## 6.4 Total

```text
TotalPrestasi = Σ(Pi)
```

dengan:

```text
i = 1 ... 20
```

---

# 7. Rata-Rata Prestasi

```text
MeanPrestasi = Σ(Pi) / N
```

Untuk tes lengkap:

```text
N = 20
```

Jika data belum lengkap:

```text
N = jumlah interval valid
```

Tetapi report harus membedakan:

```text
configuredIntervalCount = 20
completedIntervalCount = jumlah interval tersedia
```

Jangan menyebut mean 15 interval sebagai mean 20 interval.

---

# 8. Kesalahan / Salah

## 8.1 Definisi

Kesalahan adalah respons/perhitungan yang dinilai salah berdasarkan aturan scoring yang digunakan.

Data:

```text
S1 ... S20
```

Total:

```text
TotalSalah = Σ(Si)
```

## 8.2 Error rate

Gunakan konfigurasi denominator karena referensi scoring yang tersedia menunjukkan variasi denominator/faktor koreksi antarversi.

Model generik:

```text
ErrorRate = TotalSalah / ErrorDenominator × 100
```

`ErrorDenominator` harus berasal dari:

```text
scoringProfile
```

dan **tidak boleh di-hard-code di UI**.

Contoh profile:

```json
{
  "errorRate": {
    "denominatorMode": "CONFIGURED",
    "denominator": 400
  }
}
```

Jika manual yang sahih menetapkan denominator berbeda, konfigurasi dapat diganti tanpa mengubah engine.

---

# 9. Pembetulan

## 9.1 Definisi

Pembetulan adalah hasil yang ditandai/diperbaiki sesuai prosedur scoring.

```text
D1 ... D20
```

Total:

```text
TotalPembetulan = Σ(Di)
```

## 9.2 Correction rate

```text
CorrectionRate =
    TotalPembetulan / CorrectionDenominator × 100
```

Seperti kesalahan, denominator harus mengikuti scoring profile yang digunakan.

---

# 10. Penyimpangan

Penyimpangan merupakan ukuran jarak grafik kerja terhadap garis perata yang ditentukan dalam prosedur scoring.

Referensi scoring yang tersedia menjelaskan pengukuran pada titik dari sekitar interval/garis menit ke-3 sampai ke-18, sehingga terdapat **16 titik** yang digunakan dalam perhitungan metode tersebut.

## 10.1 Data dasar

```text
D1, D2, ... D16
```

masing-masing merupakan jarak absolut:

```text
Di = |workGraphPoint_i - averageLinePoint_i|
```

## 10.2 Total jarak

```text
ΣD = D1 + D2 + ... + D16
```

## 10.3 Rata-rata penyimpangan

```text
MeanDeviation = ΣD / 16
```

## 10.4 Rata-rata prestasi

```text
MeanPrestasi = ΣP / 20
```

## 10.5 Persentase penyimpangan

Bentuk yang setara:

```text
DeviationRate =
    MeanDeviation / MeanPrestasi × 100
```

atau:

```text
DeviationRate =
    ΣD × 100
    ----------------
    16 × MeanPrestasi
```

Dalam beberapa materi scoring, formula ini juga ditulis sebagai:

```text
DeviationRate =
    ΣD × 125
    ----------------
    ΣP
```

karena:

```text
MeanPrestasi = ΣP / 20
```

sehingga:

```text
16 × (ΣP / 20)
= 0.8 × ΣP
```

dan:

```text
100 / 0.8 = 125
```

## 10.6 Implementasi

```typescript
function calculateDeviationRate(
  distances: number[],
  totalPerformance: number
): number | null {

  if (distances.length !== 16) return null;
  if (totalPerformance <= 0) return null;

  const totalDistance =
    distances.reduce((sum, value) => sum + Math.abs(value), 0);

  return (totalDistance * 125) / totalPerformance;
}
```

---

# 11. Tinggi

## 11.1 Formula

```text
Tinggi = NilaiTertinggi - NilaiTerendah
```

```typescript
const high = Math.max(...performance) -
             Math.min(...performance);
```

Contoh:

```text
max = 187
min = 146

Tinggi = 187 - 146
       = 41
```

**Tinggi bukan jumlah tertinggi.**

---

# 12. Titik Puncak

## 12.1 Formula

```text
TitikPuncak = posisi interval dengan nilai maksimum
```

Jika:

```text
P12 = 187
```

dan merupakan nilai maksimum:

```text
TitikPuncak = 12
```

## 12.2 Multiple peak

Jika:

```text
P10 = 180
P12 = 180
```

maka:

```text
peakPositions = [10, 12]
```

Jangan hanya menyimpan satu puncak jika terdapat beberapa nilai maksimum yang sama.

---

# 13. Titik Terendah

```text
TitikTerendah =
    posisi interval dengan nilai minimum
```

Multiple minimum juga harus didukung.

---

# 14. Hasil Awal

```text
HasilAwal = P1
```

Jika prosedur organisasi menggunakan definisi lain, definisi harus disimpan sebagai scoring profile.

Hasil awal digunakan sebagai indikator deskriptif terhadap performa pada fase pembukaan.

---

# 15. Penurunan Awal

Salah satu metode yang ditemukan pada materi scoring:

```text
PenurunanAwal =
    HasilAwal - nilai terendah pada periode awal
```

dengan batas periode awal yang ditentukan oleh profile.

Contoh konfigurasi:

```json
{
  "earlyDrop": {
    "window": 6,
    "formula": "first_minus_early_min"
  }
}
```

Jangan menganggap hasil ini otomatis sebagai penyebab psikologis tertentu.

---

# 16. Analisis Kecepatan

Kecepatan dasar:

```text
Speed_i = P_i / 3
```

Jika:

```text
P_i = 174
```

maka:

```text
Speed_i = 58 unit/menit
```

Total speed:

```text
AverageSpeed =
    TotalPrestasi / 60
```

---

# 17. Analisis Konsistensi

## 17.1 Standard deviation

Untuk populasi:

```text
SD =
sqrt(
    Σ(Pi - Mean)² / N
)
```

Untuk sampel:

```text
SDsample =
sqrt(
    Σ(Pi - Mean)² / (N - 1)
)
```

Pilih satu metode dan simpan sebagai:

```text
statisticsProfile.standardDeviationMode
```

## 17.2 Coefficient of Variation

```text
CV =
    SD / Mean × 100
```

CV lebih kecil secara matematis berarti variasi relatif lebih kecil.

## 17.3 Consistency Index

Jika aplikasi membutuhkan indeks 0–100:

```text
ConsistencyIndex =
    100 - normalized(CV)
```

Tetapi:

> `ConsistencyIndex` adalah indeks teknis aplikasi dan bukan norma Pauli kecuali telah divalidasi.

---

# 18. Analisis Fluktuasi

Hitung:

```text
Δi = Pi - Pi-1
```

Untuk 20 interval:

```text
Δ2 ... Δ20
```

Indikator:

```text
largestRise = MAX(Δ)
largestDrop = MIN(Δ)

meanAbsoluteChange =
    MEAN(|Δi|)

positiveChangeCount =
    COUNT(Δi > 0)

negativeChangeCount =
    COUNT(Δi < 0)

stableChangeCount =
    COUNT(Δi == 0)
```

---

# 19. Threshold Fluktuasi

Jangan langsung menetapkan:

```text
|Δ| > 10 = tidak stabil
```

sebagai norma psikologis.

Gunakan:

```typescript
interface FluctuationProfile {
  riseThreshold: number;
  dropThreshold: number;
  source: string;
  version: string;
}
```

Contoh klasifikasi teknis:

```text
RISE
DROP
STABLE
```

---

# 20. Analisis Tren

Gunakan regresi linear sederhana.

Model:

```text
y = a + bx
```

Slope:

```text
b =
    Σ(x - x̄)(y - ȳ)
    ----------------
    Σ(x - x̄)²
```

Interpretasi teknis:

```text
b > 0 → positive trend
b ≈ 0 → relatively stable
b < 0 → negative trend
```

Kategori `positive/stable/negative` bersifat deskriptif sampai dipetakan ke norma.

---

# 21. Analisis Fase

Untuk 20 interval, pembagian yang praktis:

```text
Awal   = interval 1–5
Tengah = interval 6–15
Akhir  = interval 16–20
```

Hitung:

```text
earlyMean
middleMean
lateMean
```

Kemudian:

```text
earlyVsMiddle =
    middleMean - earlyMean

middleVsLate =
    lateMean - middleMean

earlyVsLate =
    lateMean - earlyMean
```

Alternatif konfigurasi:

```text
EARLY   = first 25%
MIDDLE  = middle 50%
LATE    = last 25%
```

---

# 22. Endurance / Ketahanan

Indeks teknis:

```text
EnduranceIndex =
    lateMean / earlyMean × 100
```

Contoh:

```text
earlyMean = 170
lateMean = 160

EnduranceIndex =
    160 / 170 × 100
    = 94.12
```

Artinya secara matematis output akhir sekitar 94,12% dari output awal.

Jangan langsung mengubah:

```text
94.12
```

menjadi kategori psikologis tanpa norma.

---

# 23. Work Rhythm / Irama Kerja

Engine mendeteksi:

```text
STABLE
ACCELERATING
DECELERATING
FLUCTUATING
IRREGULAR
MIXED
```

Feature yang digunakan:

```text
slope
CV
meanAbsoluteChange
largestRise
largestDrop
signChangeCount
```

Contoh:

```text
if CV low && abs(slope) low:
    STABLE

if slope positive && CV acceptable:
    ACCELERATING

if slope negative && CV acceptable:
    DECELERATING

if CV high:
    FLUCTUATING
```

Batas `low`, `acceptable`, dan `high` harus configurable.

---

# 24. Speed × Accuracy

Jika tersedia:

```text
performance
wrong
```

buat:

```text
accuracyRate =
    1 - (wrong / denominator)
```

atau:

```text
accuracyRate =
    correct / attempt × 100
```

jika struktur respons digital menyediakan `attempt` dan `correct`.

Matrix:

| Speed | Accuracy | Deskripsi teknis |
|---|---|---|
| tinggi | tinggi | high-output / high-accuracy |
| tinggi | rendah | high-output / error-prone |
| rendah | tinggi | low-output / accurate |
| rendah | rendah | low-output / low-accuracy |

Jangan mengubah matrix menjadi diagnosis.

---

# 25. Error Trend

Buat seri:

```text
S1 ... S20
```

dan:

```text
ErrorRate1 ... ErrorRate20
```

Deteksi:

```text
EARLY_ERROR
MIDDLE_ERROR
LATE_ERROR
PERSISTENT_ERROR
ISOLATED_SPIKE
RECOVERY
```

---

# 26. Correction Trend

Buat seri:

```text
D1 ... D20
```

dan deteksi:

```text
EARLY_CORRECTION
MIDDLE_CORRECTION
LATE_CORRECTION
PERSISTENT_CORRECTION
```

Pembetulan harus dipisahkan dari kesalahan.

---

# 27. LQ — Leistung Quotient

Jika norma prestasi tersedia, LQ dapat dihitung sebagai perbandingan prestasi individu terhadap rata-rata prestasi normatif.

```text
LQ =
    PrestasiIndividu
    ----------------
    MeanPrestasiNormatif
```

Contoh:

```text
Prestasi individu = 3000
Norma = 2650

LQ =
    3000 / 2650
    = 1.1321
```

Interpretasi matematis:

```text
LQ > 1 → di atas mean normatif
LQ = 1 → sama dengan mean normatif
LQ < 1 → di bawah mean normatif
```

**Penting:** norma harus memiliki:

```text
normVersion
population
ageBand
sexBand jika dipersyaratkan
source
effectiveDate
```

---

# 28. Norma

Jangan hard-code:

```text
>3000 = baik
2350–3000 = sedang
<2350 = rendah
```

sebagai aturan universal.

Materi publik yang tersedia menunjukkan adanya tabel norma Pauli dengan rentang seperti:

```text
>3000
2350–3000
<2350
```

dan variasi batas pada kesalahan, pembetulan, penyimpangan, tinggi, serta tempat puncak.

Karena terdapat variasi angka antar materi/pedoman, aplikasi harus menggunakan **norm profile yang versioned**.

Contoh:

```json
{
  "normVersion": "PAULI-NORM-2026-01",
  "population": "ORGANIZATION_DEFINED",
  "ranges": {
    "performance": [],
    "errorRate": [],
    "correctionRate": [],
    "deviationRate": [],
    "high": [],
    "peakPosition": []
  }
}
```

---

# 29. Normative Engine

```typescript
interface NormRule {
  metric:
    | "performance"
    | "errorRate"
    | "correctionRate"
    | "deviationRate"
    | "high"
    | "peakPosition"
    | "LQ";

  min?: number;
  max?: number;

  category: string;
  interpretationKey: string;
}
```

Engine:

```text
metric
  ↓
find applicable norm
  ↓
check population
  ↓
check age band
  ↓
check version
  ↓
return category
```

Jika norma tidak ditemukan:

```text
category = null
interpretationStatus = DESCRIPTIVE_ONLY
```

---

# 30. Interpretation Engine

Urutan:

```text
RAW DATA
    ↓
SCORING
    ↓
METRICS
    ↓
PATTERN
    ↓
NORM
    ↓
INTERPRETATION
```

Jangan:

```text
IF graph drops
THEN "emosi tidak stabil"
```

Gunakan:

```text
IF graph drops
THEN pattern = "POST_PEAK_DECLINE"
```

Kemudian:

```text
pattern + norm + manual rule
```

baru dapat menghasilkan interpretasi.

---

# 31. Rule Engine

Contoh rule:

```json
{
  "id": "PERFORMANCE_HIGH_STABLE",
  "conditions": [
    {
      "metric": "performanceCategory",
      "operator": "EQ",
      "value": "HIGH"
    },
    {
      "metric": "consistencyCategory",
      "operator": "EQ",
      "value": "STABLE"
    }
  ],
  "result": {
    "interpretationKey": "PRODUCTIVITY_STABLE"
  }
}
```

Rule tidak boleh mengandung diagnosis medis.

---

# 32. Pola Grafik

Engine mendukung:

```text
INCREASING
DECREASING
STABLE
FLUCTUATING
EARLY_PEAK
MIDDLE_PEAK
LATE_PEAK
EARLY_DROP
RECOVERY
POST_PEAK_DECLINE
END_STABILIZATION
MIXED
```

## 32.1 Peak location

Dengan 20 interval:

```text
1–6   → EARLY
7–14  → MIDDLE
15–20 → LATE
```

Batas ini harus configurable jika manual organisasi menggunakan pembagian berbeda.

---

# 33. Contoh Data dari Gambar

Data yang terbaca:

```text
174
146
167
161
162
170
163
165
169
181
169
187
176
160
160
```

Data lengkap tes seharusnya:

```text
P1 ... P20
```

Tetapi:

```text
P16 ... P20 = missing
```

Jangan mengisi dengan estimasi.

---

# 34. Hasil Teknis dari Data yang Terlihat

Untuk 15 interval yang tersedia:

```text
N = 15
Total = 2510
Mean = 167.33
Median = 167
Minimum = 146
Maximum = 187
Range/Tinggi = 41
SD populasi ≈ 9.53
CV ≈ 5.69%
```

Puncak:

```text
Interval 12 = 187
```

Titik terendah:

```text
Interval 2 = 146
```

Perubahan interval 1 → 15:

```text
160 - 174 = -14
```

Persentase:

```text
(-14 / 174) × 100
≈ -8.05%
```

Slope linear sekitar:

```text
+0.66
```

Namun slope positif ringan tersebut tidak boleh digunakan sendirian untuk menyatakan grafik "meningkat", karena bentuk grafik tetap memiliki fluktuasi dan penurunan akhir.

---

# 35. Validasi Data Contoh

Angka grand total yang terlihat pada gambar:

```text
3387
```

Sedangkan:

```text
SUM(P1...P15) = 2510
```

Maka:

```text
status = MISMATCH
```

Selain itu:

```text
P16–P20 = missing
```

Maka status sesi:

```text
INCOMPLETE
```

Jangan menghasilkan laporan normatif final sebelum data dan sumber angka diverifikasi.

---

# 36. Data Model Lengkap

```typescript
interface PauliMetrics {
  configuredIntervalCount: 20;
  completedIntervalCount: number;
  missingIntervalCount: number;

  totalPerformance: number;
  meanPerformance: number | null;
  medianPerformance: number | null;

  minPerformance: number | null;
  minPositions: number[];

  maxPerformance: number | null;
  maxPositions: number[];

  high: number | null;

  standardDeviation: number | null;
  coefficientVariation: number | null;

  slope: number | null;

  firstPerformance: number | null;
  lastPerformance: number | null;

  changeAbsolute: number | null;
  changePercent: number | null;

  largestRise: number | null;
  largestDrop: number | null;

  earlyMean: number | null;
  middleMean: number | null;
  lateMean: number | null;

  enduranceIndex: number | null;

  totalWrong: number | null;
  errorRate: number | null;

  totalCorrected: number | null;
  correctionRate: number | null;

  totalDeviationDistance: number | null;
  meanDeviationDistance: number | null;
  deviationRate: number | null;

  initialResult: number | null;
  earlyDrop: number | null;

  peakPositions: number[];
  lowestPositions: number[];
}
```

---

# 37. Pattern Result

```typescript
interface PauliPattern {
  code:
    | "INCREASING"
    | "DECREASING"
    | "STABLE"
    | "FLUCTUATING"
    | "EARLY_PEAK"
    | "MIDDLE_PEAK"
    | "LATE_PEAK"
    | "EARLY_DROP"
    | "RECOVERY"
    | "POST_PEAK_DECLINE"
    | "END_STABILIZATION"
    | "MIXED";

  confidence?: number;

  evidence: {
    metric: string;
    value: number | string;
  }[];
}
```

`confidence` adalah confidence teknis rule engine, bukan probabilitas diagnosis psikologis.

---

# 38. Calculation Engine

```typescript
function analyzePauli(
  intervals: PauliInterval[],
  config: PauliConfig,
  profile: ScoringProfile
): PauliMetrics {

  validateIntervals(intervals, config);

  const values = intervals
    .filter(x => x.performance != null)
    .map(x => x.performance as number);

  const n = values.length;

  const totalPerformance = sum(values);

  const meanPerformance =
    n > 0 ? totalPerformance / n : null;

  const medianPerformance =
    n > 0 ? median(values) : null;

  const minPerformance =
    n > 0 ? Math.min(...values) : null;

  const maxPerformance =
    n > 0 ? Math.max(...values) : null;

  const high =
    n > 0 ? maxPerformance! - minPerformance! : null;

  const sd =
    n > 0 ? populationSD(values) : null;

  const cv =
    meanPerformance && meanPerformance !== 0 && sd != null
      ? (sd / meanPerformance) * 100
      : null;

  const deltas = calculateDeltas(intervals);

  const slope = calculateSlope(intervals);

  return {
    // calculated metrics
  } as PauliMetrics;
}
```

---

# 39. Delta Engine

```typescript
function calculateDeltas(
  intervals: PauliInterval[]
): number[] {

  const valid = intervals
    .filter(x => x.performance != null)
    .sort((a, b) => a.intervalNumber - b.intervalNumber);

  const deltas: number[] = [];

  for (let i = 1; i < valid.length; i++) {
    deltas.push(
      (valid[i].performance ?? 0) -
      (valid[i - 1].performance ?? 0)
    );
  }

  return deltas;
}
```

---

# 40. Slope Engine

```typescript
function calculateSlope(
  intervals: PauliInterval[]
): number | null {

  const points = intervals
    .filter(x => x.performance != null)
    .map(x => ({
      x: x.intervalNumber,
      y: x.performance as number
    }));

  if (points.length < 2) return null;

  const xMean =
    points.reduce((s, p) => s + p.x, 0) / points.length;

  const yMean =
    points.reduce((s, p) => s + p.y, 0) / points.length;

  const numerator =
    points.reduce(
      (s, p) => s + (p.x - xMean) * (p.y - yMean),
      0
    );

  const denominator =
    points.reduce(
      (s, p) => s + Math.pow(p.x - xMean, 2),
      0
    );

  return denominator === 0
    ? null
    : numerator / denominator;
}
```

---

# 41. Validation Engine

Validasi:

```text
duration = 60
intervalDuration = 3
intervalCount = 20
```

Cek:

```text
duplicate interval
missing interval
negative performance
invalid interval number
invalid timestamp
interval outside session
data after completion
```

Status:

```text
VALID
WARNING
INCOMPLETE
MISMATCH
INVALID
```

---

# 42. Grand Total Validation

Jika terdapat total sumber:

```typescript
interface SourceTotalValidation {
  sourceTotal?: number;
  calculatedTotal: number;
  difference?: number;
  status:
    | "MATCH"
    | "MISMATCH"
    | "NOT_AVAILABLE";
}
```

Formula:

```text
difference =
    sourceTotal - calculatedTotal
```

---

# 43. Database

## `psych_tests`

```text
id
code
name
version
duration_minutes
interval_duration_minutes
interval_count
created_at
updated_at
```

## `test_sessions`

```text
id
tenant_id
participant_id
test_id
started_at
completed_at
status
assessment_version
scoring_version
norm_version
interpretation_version
report_version
```

## `pauli_intervals`

```text
id
session_id
interval_number
start_second
end_second
performance
wrong
corrected
missed_addition
trench_count
deviation_distance
created_at
updated_at
```

## `pauli_metrics`

```text
id
session_id
total_performance
mean_performance
median_performance
min_performance
max_performance
high
sd
cv
slope
error_rate
correction_rate
deviation_rate
endurance_index
peak_positions_json
pattern_json
created_at
```

## `norm_profiles`

```text
id
test_code
version
population
age_min
age_max
sex
metric
min_value
max_value
category
interpretation_key
source
effective_date
```

## `interpretation_rules`

```text
id
test_code
version
rule_code
priority
conditions_json
result_json
active
```

---

# 44. API

## Start session

```http
POST /api/assessments/pauli/sessions
```

## Save interval

```http
POST /api/assessments/pauli/sessions/:sessionId/intervals
```

## Complete session

```http
POST /api/assessments/pauli/sessions/:sessionId/complete
```

## Calculate scoring

```http
POST /api/assessments/pauli/sessions/:sessionId/score
```

## Analyze

```http
POST /api/assessments/pauli/sessions/:sessionId/analyze
```

## Get report

```http
GET /api/assessments/pauli/sessions/:sessionId/report
```

## Export PDF

```http
POST /api/assessments/pauli/sessions/:sessionId/report/export
```

---

# 45. API Response

```json
{
  "sessionId": "PAULI-001",
  "status": "ANALYZED",

  "configuration": {
    "durationMinutes": 60,
    "intervalDurationMinutes": 3,
    "intervalCount": 20
  },

  "dataStatus": {
    "completedIntervals": 20,
    "missingIntervals": 0,
    "validation": "VALID"
  },

  "metrics": {
    "totalPerformance": 0,
    "meanPerformance": 0,
    "high": 0,
    "peakPositions": [],
    "errorRate": null,
    "correctionRate": null,
    "deviationRate": null,
    "enduranceIndex": 0
  },

  "patterns": [],

  "norm": {
    "version": null,
    "status": "NOT_AVAILABLE"
  },

  "interpretation": {
    "status": "DESCRIPTIVE_ONLY",
    "items": []
  }
}
```

---

# 46. Report Structure

```text
01 Cover
02 Identitas Peserta
03 Informasi Assessment
04 Status Validasi
05 Executive Summary
06 Tabel Skoring
07 Data 20 Interval
08 Pauligram
09 Produktivitas
10 Kecepatan
11 Kesalahan
12 Pembetulan
13 Penyimpangan
14 Tinggi
15 Titik Puncak
16 Konsistensi
17 Fluktuasi
18 Ketahanan
19 Irama Kerja
20 Speed × Accuracy
21 Norma
22 Interpretasi
23 Kekuatan Relatif
24 Area yang Perlu Dipantau
25 Kesimpulan
26 Professional Review
27 Technical Appendix
28 Audit Metadata
```

---

# 47. Grafik Pauligram

Gunakan:

```text
X-axis = interval 1–20
Y-axis = prestasi
```

Tambahkan:

```text
performance line
mean line
minimum marker
maximum marker
peak marker
```

Jika data belum lengkap:

```text
P16–P20 = null
```

Jangan membuat garis palsu.

---

# 48. Grafik Pendukung

Aplikasi dapat menyediakan:

### Grafik 1 — Performance Curve

```text
P1 ... P20
```

### Grafik 2 — Error Rate

```text
E1 ... E20
```

### Grafik 3 — Correction

```text
C1 ... C20
```

### Grafik 4 — Deviation

```text
D1 ... D16
```

### Grafik 5 — Speed × Accuracy

Scatter/position matrix.

---

# 49. Narasi Otomatis

Narasi harus mempunyai tiga tingkat:

## Level 1 — Data

Contoh:

```text
Jumlah prestasi tercatat 2.510 pada 15 interval yang tersedia.
```

## Level 2 — Deskriptif

```text
Performa menunjukkan penurunan pada interval awal,
pemulihan, peningkatan menuju interval ke-12,
kemudian penurunan pada fase akhir.
```

## Level 3 — Normatif

Hanya jika:

```text
normVersion tersedia
ruleVersion tersedia
population cocok
```

Jika tidak:

```text
interpretationStatus = DESCRIPTIVE_ONLY
```

---

# 50. Contoh Narasi Data Gambar

```text
Data yang tersedia mencakup 15 dari 20 interval yang direncanakan.
Total prestasi pada data yang terbaca adalah 2.510 dengan rata-rata
167,33 per interval. Nilai terendah tercatat pada interval ke-2
sebesar 146 dan nilai tertinggi pada interval ke-12 sebesar 187.

Grafik menunjukkan penurunan tajam pada awal pengerjaan, kemudian
pemulihan dan peningkatan menuju puncak pada interval ke-12.
Setelah puncak, performa menurun hingga interval ke-14 dan berada
pada nilai yang sama pada interval ke-15.

Karena interval 16–20 belum tersedia dan terdapat ketidaksesuaian
antara grand total sumber dan hasil penjumlahan interval yang terbaca,
hasil ini harus diperlakukan sebagai analisis parsial/deskriptif.
```

---

# 51. Professional Interpretation

Format:

```text
Data kuantitatif
        +
Pola grafik
        +
Norma
        +
Observasi
        +
Instrumen lain
        ↓
Interpretasi profesional
```

Jangan membuat:

```text
Graph ↓ = emotional instability
```

atau:

```text
High error = careless personality
```

secara otomatis.

---

# 52. Status Interpretasi

```text
RAW_ONLY
DESCRIPTIVE_ONLY
NORM_REFERENCED
PROFESSIONALLY_REVIEWED
FINAL
```

### RAW_ONLY

Data belum dihitung.

### DESCRIPTIVE_ONLY

Statistik tersedia tetapi norma belum diterapkan.

### NORM_REFERENCED

Norma telah diterapkan.

### PROFESSIONALLY_REVIEWED

Hasil telah direview profesional.

### FINAL

Laporan telah disahkan sesuai workflow organisasi.

---

# 53. Security

Scoring harus dilakukan server-side.

Jangan mempercayai:

```text
clientScore
clientAccuracy
clientInterpretation
clientNormCategory
```

Server harus menentukan:

```text
score
metrics
patterns
norm
interpretation
```

Proteksi:

```text
RBAC
tenant isolation
audit trail
encryption at rest
TLS
short-lived report token
```

---

# 54. Audit Trail

```typescript
interface AssessmentAudit {
  sessionId: string;
  actorId: string;
  action: string;
  timestamp: string;

  previousVersion?: string;
  newVersion?: string;

  metadata?: Record<string, unknown>;
}
```

Audit event:

```text
SESSION_STARTED
INTERVAL_RECORDED
SESSION_COMPLETED
SCORING_STARTED
SCORING_COMPLETED
ANALYSIS_COMPLETED
NORM_APPLIED
REPORT_GENERATED
REPORT_REVIEWED
REPORT_APPROVED
REPORT_EXPORTED
```

---

# 55. Versioning

Laporan harus menyimpan:

```text
assessmentVersion
scoringVersion
normVersion
interpretationVersion
reportVersion
```

Contoh:

```json
{
  "assessmentVersion": "PAULI-1.0",
  "scoringVersion": "PAULI-SCORE-1.0",
  "normVersion": "PAULI-NORM-2026.1",
  "interpretationVersion": "PAULI-INT-1.0",
  "reportVersion": "PAULI-REPORT-1.0"
}
```

Dengan ini laporan lama dapat direproduksi.

---

# 56. Scoring Profile

Karena ditemukan variasi formula/ambang pada materi publik, gunakan profile.

```typescript
interface ScoringProfile {
  code: string;
  version: string;

  fullColumnValue: number;
  trenchPenalty: number;

  errorDenominatorMode:
    | "FIXED"
    | "CONFIGURED"
    | "MANUAL";

  errorDenominator?: number;

  correctionDenominatorMode:
    | "FIXED"
    | "CONFIGURED"
    | "MANUAL";

  correctionDenominator?: number;

  deviationPointCount: number;

  deviationFormula:
    | "MEAN_DISTANCE_OVER_MEAN_PERFORMANCE"
    | "SUM_DISTANCE_TIMES_125_OVER_TOTAL";

  standardDeviationMode:
    | "POPULATION"
    | "SAMPLE";
}
```

---

# 57. Mengapa Profile Wajib

Materi scoring Pauli yang tersedia secara publik menunjukkan perbedaan pada:

- rentang norma;
- denominator kesalahan;
- denominator pembetulan;
- batas tinggi;
- batas tempat puncak;
- detail faktor koreksi;
- metode scoring pada bagian tertentu.

Karena itu aplikasi tidak boleh memiliki satu angka universal yang ditanam dalam source code.

Gunakan:

```text
Profile → Version → Source → Effective Date
```

---

# 58. Digital vs Manual Pauli

Aplikasi harus membedakan dua mode:

## Mode A — Manual Scoring

Input:

```text
performance per interval
wrong
corrected
deviation
trench
missedAddition
```

Cocok untuk memasukkan hasil lembar Pauli fisik.

## Mode B — Digital Assessment

Sistem menyimpan:

```text
raw operation
response
timestamp
interval
correct/incorrect
```

Kemudian server melakukan agregasi:

```text
raw response
   ↓
interval
   ↓
performance
   ↓
error
   ↓
correction
   ↓
analysis
```

Jangan mencampur definisi scoring manual dengan scoring digital tanpa profile yang jelas.

---

# 59. OCR / Image Scoring

Jika sistem menerima foto/scan Pauligram:

```text
IMAGE
 ↓
OCR / Computer Vision
 ↓
Detect interval
 ↓
Read performance
 ↓
Read error/correction
 ↓
Read graph points
 ↓
Human verification
 ↓
Scoring Engine
```

OCR tidak boleh langsung membuat laporan final.

Status:

```text
OCR_DETECTED
NEEDS_REVIEW
VERIFIED
SCORED
```

---

# 60. Data Quality

Gunakan:

```text
HIGH
MEDIUM
LOW
```

berdasarkan:

```text
OCR confidence
missing values
duplicate interval
grand total mismatch
graph inconsistency
manual verification
```

---

# 61. QA Test Cases

## Session

- [ ] durasi tepat 60 menit
- [ ] interval tepat 20
- [ ] interval tepat 3 menit
- [ ] tidak ada interval ke-21
- [ ] timer tidak dapat diperpanjang client

## Performance

- [ ] semua interval valid
- [ ] semua interval kosong
- [ ] sebagian interval kosong
- [ ] nilai nol
- [ ] nilai negatif ditolak
- [ ] duplicate interval ditolak

## Statistics

- [ ] mean
- [ ] median
- [ ] min
- [ ] max
- [ ] high
- [ ] SD
- [ ] CV
- [ ] slope
- [ ] division by zero

## Error

- [ ] error = 0
- [ ] error tinggi
- [ ] error per interval
- [ ] denominator profile berubah

## Correction

- [ ] correction = 0
- [ ] correction per interval
- [ ] denominator profile berubah

## Deviation

- [ ] 16 titik tersedia
- [ ] titik kurang dari 16
- [ ] total performance = 0
- [ ] formula alternatif

## Pattern

- [ ] increasing
- [ ] decreasing
- [ ] stable
- [ ] fluctuating
- [ ] early peak
- [ ] middle peak
- [ ] late peak
- [ ] recovery
- [ ] post-peak decline

## Norm

- [ ] norm ditemukan
- [ ] norm tidak ditemukan
- [ ] population mismatch
- [ ] age mismatch
- [ ] version mismatch

## Security

- [ ] unauthorized report
- [ ] cross-tenant access
- [ ] modified result
- [ ] expired report token
- [ ] scoring tampering

---

# 62. Definition of Done

Modul dianggap selesai jika:

- [ ] 60 menit berjalan benar
- [ ] 20 interval tersedia
- [ ] setiap interval = 3 menit
- [ ] raw data tersimpan
- [ ] scoring server-side
- [ ] total prestasi dihitung
- [ ] mean dihitung
- [ ] median dihitung
- [ ] tinggi dihitung
- [ ] titik puncak dihitung
- [ ] titik terendah dihitung
- [ ] hasil awal dihitung
- [ ] penurunan awal dihitung
- [ ] kesalahan dihitung
- [ ] pembetulan dihitung
- [ ] penyimpangan dihitung
- [ ] SD dihitung
- [ ] CV dihitung
- [ ] slope dihitung
- [ ] endurance dihitung
- [ ] fluctuation dihitung
- [ ] work rhythm tersedia
- [ ] speed × accuracy tersedia bila data mendukung
- [ ] Pauligram tersedia
- [ ] validasi data tersedia
- [ ] norm engine terpisah
- [ ] interpretation engine terpisah
- [ ] scoring profile versioned
- [ ] norm versioned
- [ ] report versioned
- [ ] audit trail tersedia
- [ ] professional review tersedia
- [ ] PDF report tersedia
- [ ] tidak ada diagnosis otomatis
- [ ] QA lulus

---

# 63. Arsitektur Final

```text
                  PAULI SESSION
                       │
                       ▼
                  RAW INPUT
                       │
             ┌─────────┴─────────┐
             ▼                   ▼
       MANUAL INPUT          DIGITAL INPUT
             │                   │
             └─────────┬─────────┘
                       ▼
                VALIDATION ENGINE
                       │
                       ▼
                 SCORING ENGINE
                       │
             ┌─────────┴─────────┐
             ▼                   ▼
       PERFORMANCE          ERROR/CORRECTION
             │                   │
             └─────────┬─────────┘
                       ▼
                 INTERVAL ENGINE
                       │
                       ▼
                 METRICS ENGINE
                       │
       ┌───────────────┼────────────────┐
       ▼               ▼                ▼
   PRODUCTIVITY     ACCURACY        CONSISTENCY
       │               │                │
       └───────────────┼────────────────┘
                       ▼
                PATTERN ENGINE
                       │
       ┌───────────────┼────────────────┐
       ▼               ▼                ▼
     TREND          ENDURANCE       FLUCTUATION
       │               │                │
       └───────────────┼────────────────┘
                       ▼
                  NORM ENGINE
                       │
                       ▼
             INTERPRETATION ENGINE
                       │
                       ▼
                  REPORT ENGINE
                       │
             ┌─────────┴─────────┐
             ▼                   ▼
          WEB REPORT          PDF REPORT
             │                   │
             └─────────┬─────────┘
                       ▼
                  AUDIT TRAIL
```

---

# 64. Rekomendasi Implementasi

Prioritas pengerjaan:

### Phase 1 — Core

```text
20 interval
60 menit
3 menit/interval
raw data
validation
```

### Phase 2 — Scoring

```text
performance
wrong
corrected
deviation
high
peak
```

### Phase 3 — Analytics

```text
mean
median
SD
CV
slope
trend
fluctuation
endurance
rhythm
```

### Phase 4 — Norm

```text
norm profile
LQ
category
version
```

### Phase 5 — Interpretation

```text
rule engine
narrative
professional review
```

### Phase 6 — Report

```text
Pauligram
KPI
tables
narrative
PDF
audit
```

---

# 65. Prinsip Final

Aplikasi Pauli yang baik **bukan hanya menghitung total**.

Mesin harus mempertahankan tiga lapisan:

```text
1. WHAT HAPPENED
   Data & scoring

2. WHAT THE DATA SHOWS
   Statistical & pattern analysis

3. WHAT IT MAY MEAN
   Norm + manual + professional interpretation
```

Dengan demikian:

```text
RAW DATA
   ↓
SCORING
   ↓
STATISTICS
   ↓
PAULIGRAM
   ↓
PATTERN
   ↓
NORM
   ↓
INTERPRETATION
   ↓
PROFESSIONAL REVIEW
   ↓
FINAL REPORT
```

**Jangan melewati lapisan norma/professional review untuk menghasilkan kesimpulan psikologis formal.**

---

# 66. Referensi Implementasi

Dokumen ini menggabungkan struktur implementasi yang telah dibuat sebelumnya dengan pedoman acuan penilaian dan materi scoring yang tersedia.

Aspek Pauli dalam acuan sebelumnya mencakup ketelitian, kecepatan, ketekunan, daya tahan, produktivitas, keuletan, konsistensi, sikap terhadap tekanan, pengendalian emosi, sikap kerja, dan penyesuaian. fileciteturn1file1L1290-L1325

Acuan implementasi sebelumnya juga menetapkan pemisahan antara raw data, scoring, interval aggregation, analysis, norm, interpretation, dan report, serta menekankan versioning dan professional review. fileciteturn1file0L198-L225

Dokumen acuan tersebut juga menetapkan bahwa accuracy/error, omission, consistency, fluctuation, endurance, work rhythm, dan speed × accuracy dapat menjadi modul analisis terpisah. fileciteturn0file2L204-L255 fileciteturn0file2L281-L363 fileciteturn0file2L368-L424

---

# 67. Catatan Validitas dan Penggunaan Profesional

Materi publik mengenai scoring Pauli menunjukkan variasi rumus denominator dan rentang norma. Karena itu:

```text
FORMULA TEKNIS
≠
NORMA UNIVERSAL
```

dan:

```text
STATISTIK
≠
DIAGNOSIS
```

Sebelum modul digunakan untuk keputusan seleksi atau laporan psikologis formal, owner instrumen/psikolog yang berwenang harus menetapkan:

```text
scoring profile
norm profile
population
cutoff
interpretation rules
report wording
```

Semua perubahan harus versioned dan diaudit.

---

## END OF SPECIFICATION
