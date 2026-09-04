# OPENCODE — PAULI GRAPH DESIGN & IMPLEMENTATION SPECIFICATION

## Status
Implementation-ready specification for OpenCode.

## Scope
Fokus dokumen ini hanya pada **desain, rendering, interaksi, analisis visual, dan implementasi grafik Tes Pauli/Pauligram** pada aplikasi psikotes digital.

Dokumen ini dapat diberikan langsung kepada OpenCode sebagai instruksi implementasi.

---

# 1. Tujuan Utama

Bangun modul visualisasi Pauligram yang:

1. menampilkan performa setiap interval secara jelas;
2. mempertahankan bentuk kurva asli tanpa manipulasi visual;
3. menampilkan garis rata-rata;
4. menandai titik tertinggi dan terendah;
5. menampilkan fase awal, tengah, dan akhir;
6. menampilkan trend secara terpisah dari kurva aktual;
7. mendukung data lengkap maupun parsial;
8. tidak mengarang data yang hilang;
9. dapat digunakan pada dashboard maupun laporan PDF;
10. responsif pada desktop, tablet, dan layar kecil;
11. memiliki tooltip interaktif;
12. dapat diekspor sebagai SVG/PNG/PDF;
13. menggunakan data hasil scoring server-side;
14. memisahkan data, calculation engine, chart configuration, dan presentation.

Acuan sebelumnya menetapkan bahwa analisis grafik harus memperhatikan pola awal, tengah, akhir, titik tertinggi, titik terendah, arah trend, dan fluktuasi. fileciteturn0file0L54-L87

---

# 2. Prinsip Desain Visual

Gunakan gaya:

```text
Professional
Clinical-inspired
Minimal
Data-centric
Modern Enterprise
High readability
Low visual noise
```

Hindari:

```text
3D chart
gradient berlebihan
shadow berat
animasi berlebihan
warna neon
chart decoration yang tidak memiliki makna
```

Grafik harus terlihat seperti bagian dari **sistem assessment profesional**, bukan dashboard marketing.

---

# 3. Struktur Halaman Grafik

Layout utama:

```text
┌──────────────────────────────────────────────────────────────┐
│ ANALISIS GRAFIK KERJA                                        │
│ Profil performa sepanjang pengerjaan                         │
│                                                              │
│ [20 Interval] [Mean 167.3] [Peak 187] [Range 41]            │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│                 PERFORMANCE CURVE                            │
│                                                              │
│ 200 ┤                         ● Peak                          │
│     │                     ╭───╯╲                             │
│ 180 ┤       ╭──╮     ╭───╯      ╲                           │
│     │   ╭───╯  ╰─────╯         ───────── Mean               │
│ 160 ┤───╯                                                    │
│     │                                                        │
│ 140 ┤      ● Lowest                                          │
│     └──────────────────────────────────────────────────────  │
│       1  2  3  4  5 ... 10 ... 15 ... 20                   │
│                                                              │
├──────────────────────────────────────────────────────────────┤
│ Legend: ● Performance  ─ Mean  ─ Trend                       │
├──────────────────────────────────────────────────────────────┤
│ Pattern: Mixed / Peak at Middle                              │
│ Trend: Positive                                             │
│ Variability: CV 5.69%                                       │
└──────────────────────────────────────────────────────────────┘
```

---

# 4. Grafik Utama: Performance Curve

Grafik utama harus menggunakan:

```text
Line Chart
```

Bukan bar chart sebagai visual utama.

Data:

```typescript
interface PerformancePoint {
  interval: number;
  value: number | null;
}
```

Contoh:

```typescript
const performanceData = [
  { interval: 1, value: 174 },
  { interval: 2, value: 146 },
  { interval: 3, value: 167 },
  { interval: 4, value: 161 },
  { interval: 5, value: 162 },
  { interval: 6, value: 170 },
  { interval: 7, value: 163 },
  { interval: 8, value: 165 },
  { interval: 9, value: 169 },
  { interval: 10, value: 181 },
  { interval: 11, value: 169 },
  { interval: 12, value: 187 },
  { interval: 13, value: 176 },
  { interval: 14, value: 160 },
  { interval: 15, value: 160 },
  { interval: 16, value: null },
  { interval: 17, value: null },
  { interval: 18, value: null },
  { interval: 19, value: null },
  { interval: 20, value: null }
];
```

**Jangan mengisi `null` dengan 0.**

---

# 5. Elemen Visual Wajib

Performance Curve wajib memiliki:

### A. Actual Performance Line

```text
P1 → P2 → ... → P20
```

### B. Mean Line

Horizontal reference:

```text
y = meanPerformance
```

### C. Peak Marker

Marker pada:

```text
maxPerformance
```

### D. Lowest Marker

Marker pada:

```text
minPerformance
```

### E. Trend Line

Trend linear ditampilkan sebagai elemen sekunder.

Trend tidak boleh menggantikan kurva aktual.

### F. Missing Data

Jika interval kosong:

```text
P16 = null
```

jangan digambar sebagai:

```text
P16 = 0
```

Gunakan gap pada line.

---

# 6. Warna Grafik

Gunakan semantic color system.

Contoh design token:

```css
--chart-performance: var(--color-primary);
--chart-mean: var(--color-muted);
--chart-trend: var(--color-accent);
--chart-peak: var(--color-success);
--chart-low: var(--color-warning);
--chart-grid: var(--color-border);
```

Jangan hard-code warna di komponen chart.

Contoh:

```tsx
stroke="var(--chart-performance)"
```

bukan:

```tsx
stroke="#2563EB"
```

Dengan demikian theme dapat diganti tanpa mengubah chart component.

---

# 7. Hierarki Visual

Prioritas:

```text
1. Actual curve
2. Peak / lowest
3. Mean
4. Trend
5. Grid
6. Secondary annotation
```

Kurva aktual harus selalu paling mudah dibaca.

Mean dan trend tidak boleh lebih dominan daripada kurva aktual.

---

# 8. Ketebalan Garis

Rekomendasi:

```text
Actual line : 2–3 px
Mean line   : 1–1.5 px
Trend line  : 1.5–2 px
Grid        : 1 px
```

Mean/trend dapat menggunakan dash:

```text
Mean  → dashed
Trend → dotted/dashed
```

Actual line tetap solid.

---

# 9. Marker

Jangan menggunakan marker besar pada semua titik.

Default:

```text
normal point = small / hidden
peak         = emphasized
lowest       = emphasized
hover        = emphasized
```

Tujuan:

```text
mengurangi clutter
```

Jika pengguna hover:

```text
tooltip + point highlight
```

---

# 10. Tooltip

Tooltip harus menampilkan:

```text
Interval 12
Waktu 33:00–36:00

Prestasi
187

Posisi
Peak

Deviasi dari Mean
+19.67

Trend
+...
```

Jika tersedia:

```text
Salah
Pembetulan
Kecepatan
Akurasi
```

Contoh:

```text
┌─────────────────────┐
│ Interval 12         │
│ 33:00 – 36:00       │
│                     │
│ Prestasi     187    │
│ Mean         167.3  │
│ Δ Mean       +19.7  │
│ Posisi       Puncak │
└─────────────────────┘
```

---

# 11. X-Axis

Label:

```text
1
2
3
...
20
```

Tambahkan subtitle:

```text
Interval (3 menit)
```

Jangan menggunakan:

```text
0, 1, 2, 3
```

karena interval dimulai dari 1.

---

# 12. X-Axis Phase Annotation

Tambahkan pembagian:

```text
FASE AWAL
1–5

FASE TENGAH
6–15

FASE AKHIR
16–20
```

Namun jangan menggunakan background block yang terlalu kuat.

Lebih baik:

```text
small phase label
```

di bawah axis.

---

# 13. Y-Axis

Y-axis harus dihitung dari data.

Jangan selalu:

```text
0–300
```

jika rentang data hanya:

```text
140–190
```

Gunakan padding:

```typescript
const padding = (max - min) * 0.1;
```

Tetapi:

```text
minimumAxis = floor((min - padding) / step) * step
maximumAxis = ceil((max + padding) / step) * step
```

Jangan memotong kurva secara misleading.

---

# 14. Mean Line

Mean ditampilkan sebagai:

```text
MEAN 167.33
```

Label dapat diletakkan pada sisi kanan grafik.

Contoh:

```text
──────────── Mean 167.3
```

Mean harus berasal dari calculation engine:

```typescript
metrics.meanPerformance
```

bukan dihitung ulang di UI.

---

# 15. Peak Annotation

Jika:

```text
max = 187
interval = 12
```

render:

```text
● 187
  Puncak
  Interval 12
```

Jika multiple peak:

```text
peakPositions = [10, 12]
```

semua peak harus dapat ditampilkan.

---

# 16. Lowest Annotation

Jika:

```text
min = 146
interval = 2
```

render:

```text
● 146
  Terendah
  Interval 2
```

---

# 17. Trend Line

Trend menggunakan slope dari server-side analysis.

Input:

```typescript
{
  slope: number;
  intercept: number;
}
```

Formula:

```text
y = intercept + slope × x
```

Jangan melakukan regresi ulang di browser.

---

# 18. Trend Classification

Technical classification:

```text
POSITIVE
STABLE
NEGATIVE
```

Aturan:

```typescript
type Trend =
  | "POSITIVE"
  | "STABLE"
  | "NEGATIVE";
```

Threshold harus datang dari:

```text
analysis profile
```

bukan hard-coded.

---

# 19. Fluctuation Visualization

Jangan hanya memberikan angka CV.

Tambahkan indikator:

```text
LOW
MODERATE
HIGH
```

hanya jika classification threshold telah dikonfigurasi.

Visual:

```text
Variability

LOW ─────●──────── HIGH
         5.69%
```

Jika belum ada norma:

```text
Variability
CV 5.69%
```

tanpa label psikologis.

---

# 20. Performance Summary Cards

Di atas grafik:

```text
┌─────────────┐
│ TOTAL       │
│ 2,510       │
│ Performance │
└─────────────┘

┌─────────────┐
│ MEAN        │
│ 167.33      │
│ / interval  │
└─────────────┘

┌─────────────┐
│ PEAK        │
│ 187         │
│ Interval 12 │
└─────────────┘

┌─────────────┐
│ RANGE       │
│ 41          │
│ Max – Min   │
└─────────────┘
```

Card harus ringkas.

Jangan memasukkan interpretasi psikologis pada KPI card.

---

# 21. Secondary Charts

Setelah Performance Curve, gunakan grid:

```text
┌─────────────────────────┬─────────────────────────┐
│ Error Rate              │ Correction              │
│                         │                         │
│ line / bar              │ line / bar              │
└─────────────────────────┴─────────────────────────┘

┌─────────────────────────┬─────────────────────────┐
│ Speed                   │ Accuracy                │
│                         │                         │
│ line                    │ line                    │
└─────────────────────────┴─────────────────────────┘
```

Chart secondary lebih kecil daripada Performance Curve.

---

# 22. Error Chart

Data:

```typescript
interface ErrorPoint {
  interval: number;
  wrong: number | null;
}
```

Visual:

```text
X = interval
Y = wrong
```

Jika error rate tersedia:

```text
Error Rate %
```

Tooltip:

```text
Interval 12
Salah: 4
Error Rate: 2.1%
```

---

# 23. Correction Chart

Data:

```typescript
interface CorrectionPoint {
  interval: number;
  corrected: number | null;
}
```

Gunakan line chart atau compact bar chart.

Tujuan:

```text
melihat distribusi pembetulan
```

bukan memberikan diagnosis.

---

# 24. Deviation Chart

Deviation memiliki jumlah titik yang dapat berbeda dari interval.

Jika scoring profile menetapkan 16 titik:

```text
D1 ... D16
```

Tampilkan:

```text
Deviation from Mean
```

Gunakan:

```text
bar/line
```

Tooltip:

```text
Point 8
Deviation: 4
```

---

# 25. Speed Chart

Formula:

```text
speed_i = performance_i / intervalDurationMinutes
```

Untuk standar 3 menit:

```text
speed_i = performance_i / 3
```

Tetapi UI menerima hasil dari server:

```typescript
speed
```

Jangan mengasumsikan 3 menit di component.

---

# 26. Accuracy Chart

Jika raw response digital tersedia:

```text
accuracy =
    correct / attempt × 100
```

Tampilkan:

```text
Accuracy %
```

Jika denominator tidak tersedia:

```text
N/A
```

Jangan membuat accuracy dari data yang tidak cukup.

---

# 27. Speed × Accuracy Matrix

Gunakan scatter plot.

```text
Accuracy
100% │              ●
     │
 90% │       ●
     │
 80% │
     │
 70% │   ●
     └──────────────────
       Low      Speed     High
```

Quadrant:

```text
High Speed + High Accuracy
High Speed + Low Accuracy
Low Speed + High Accuracy
Low Speed + Low Accuracy
```

Label quadrant bersifat deskriptif.

---

# 28. Interactive Chart

Wajib:

```text
hover
tooltip
focus point
legend toggle
responsive resize
```

Opsional:

```text
zoom
download SVG
download PNG
fullscreen
```

Untuk laporan PDF:

```text
static rendering
```

---

# 29. Library yang Disarankan

Jika stack menggunakan React/Next.js:

### Pilihan utama

```text
Recharts
```

Cocok untuk:

```text
line chart
tooltip
reference line
reference dot
responsive chart
```

### Alternatif

```text
ECharts
```

gunakan jika membutuhkan:

```text
advanced interaction
large dataset
complex annotation
```

### Hindari

```text
chart library yang membutuhkan browser-only rendering
```

tanpa wrapper `dynamic import`.

---

# 30. Struktur Komponen

Buat:

```text
src/
└── components/
    └── assessments/
        └── pauli/
            └── charts/
                ├── PauliPerformanceChart.tsx
                ├── PauliErrorChart.tsx
                ├── PauliCorrectionChart.tsx
                ├── PauliDeviationChart.tsx
                ├── PauliSpeedChart.tsx
                ├── PauliAccuracyChart.tsx
                ├── PauliSpeedAccuracyMatrix.tsx
                ├── PauliChartTooltip.tsx
                ├── PauliChartLegend.tsx
                ├── PauliChartEmptyState.tsx
                └── PauliChartSkeleton.tsx
```

---

# 31. Jangan Campur Calculation dan UI

SALAH:

```tsx
<PauliChart
  data={rawData.map(...calculateMean...)}
/>
```

BENAR:

```text
raw data
   ↓
analysis service
   ↓
chart view model
   ↓
chart component
```

Chart component hanya melakukan rendering.

---

# 32. Chart View Model

Gunakan:

```typescript
interface PauliChartViewModel {
  performance: PerformancePoint[];

  mean: number | null;

  peak: {
    value: number;
    positions: number[];
  } | null;

  lowest: {
    value: number;
    positions: number[];
  } | null;

  trend: {
    slope: number;
    intercept: number;
    type: "POSITIVE" | "STABLE" | "NEGATIVE";
  } | null;

  phases: {
    early: [number, number];
    middle: [number, number];
    late: [number, number];
  };

  dataStatus: {
    expectedIntervals: number;
    availableIntervals: number;
    missingIntervals: number;
  };
}
```

---

# 33. Adapter Layer

Buat:

```text
PauliAnalysisResult
        ↓
PauliChartAdapter
        ↓
PauliChartViewModel
        ↓
PauliPerformanceChart
```

Dengan demikian backend dapat berubah tanpa merusak UI.

---

# 34. Example Component

Contoh implementasi React + Recharts:

```tsx
"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ReferenceDot,
  ResponsiveContainer,
} from "recharts";

interface Props {
  data: {
    interval: number;
    value: number | null;
  }[];

  mean: number | null;

  peak?: {
    interval: number;
    value: number;
  };

  lowest?: {
    interval: number;
    value: number;
  };

  trend?: {
    start: number;
    end: number;
  };
}

export function PauliPerformanceChart({
  data,
  mean,
  peak,
  lowest,
  trend,
}: Props) {
  return (
    <ResponsiveContainer width="100%" height={420}>
      <LineChart
        data={data}
        margin={{
          top: 24,
          right: 32,
          left: 8,
          bottom: 32,
        }}
      >
        <CartesianGrid
          stroke="var(--chart-grid)"
          strokeDasharray="3 3"
        />

        <XAxis
          dataKey="interval"
          tick={{ fontSize: 12 }}
          label={{
            value: "Interval (3 menit)",
            position: "insideBottom",
            offset: -18,
          }}
        />

        <YAxis
          tick={{ fontSize: 12 }}
          domain={["auto", "auto"]}
        />

        <Tooltip />

        {mean !== null && (
          <ReferenceLine
            y={mean}
            stroke="var(--chart-mean)"
            strokeDasharray="6 4"
          />
        )}

        {peak && (
          <ReferenceDot
            x={peak.interval}
            y={peak.value}
            r={6}
            fill="var(--chart-peak)"
          />
        )}

        {lowest && (
          <ReferenceDot
            x={lowest.interval}
            y={lowest.value}
            r={6}
            fill="var(--chart-low)"
          />
        )}

        <Line
          type="linear"
          dataKey="value"
          connectNulls={false}
          stroke="var(--chart-performance)"
          strokeWidth={2.5}
          dot={false}
          activeDot={{ r: 5 }}
        />

        {trend && (
          <Line
            data={[
              { interval: 1, trend: trend.start },
              { interval: 20, trend: trend.end },
            ]}
            dataKey="trend"
            stroke="var(--chart-trend)"
            strokeDasharray="5 5"
            strokeWidth={1.5}
            dot={false}
          />
        )}
      </LineChart>
    </ResponsiveContainer>
  );
}
```

Catatan: contoh di atas adalah pola implementasi; sesuaikan API chart library dengan versi dependency proyek.

---

# 35. Masalah pada Trend Line

Jangan memasukkan trend sebagai data performance:

```text
value
trend
```

dalam satu array tanpa kontrol.

Lebih aman menggunakan layer/chart series yang jelas.

Tujuan:

```text
actual data ≠ derived trend
```

---

# 36. Empty State

Jika tidak ada data:

```text
┌────────────────────────────────────────┐
│                                        │
│             No chart data              │
│                                        │
│  Data performa belum tersedia.         │
│  Grafik akan muncul setelah scoring.   │
│                                        │
└────────────────────────────────────────┘
```

Jangan render:

```text
flat line at 0
```

---

# 37. Partial Data State

Jika hanya 15/20 interval:

```text
┌────────────────────────────────────────┐
│ ⚠ Data belum lengkap                   │
│ 15 dari 20 interval tersedia           │
│                                        │
│ Grafik menampilkan data yang tersedia. │
└────────────────────────────────────────┘
```

Grafik berhenti pada interval 15.

Interval 16–20 tetap dapat terlihat pada axis jika desain membutuhkan konteks, tetapi tanpa titik/garis palsu.

---

# 38. Data Validation Badge

Di header chart:

```text
● Data Valid
```

atau:

```text
● Data Parsial
```

atau:

```text
● Perlu Verifikasi
```

Status:

```typescript
type DataStatus =
  | "VALID"
  | "PARTIAL"
  | "MISMATCH"
  | "INVALID";
```

---

# 39. Mismatch State

Jika:

```text
sourceGrandTotal != calculatedGrandTotal
```

tampilkan:

```text
⚠ Perlu verifikasi

Total pada sumber: 3.387
Total interval:    2.510
Selisih:             877
```

Jangan menyembunyikan mismatch.

---

# 40. Chart Annotation Rules

Gunakan maksimal:

```text
1–2 major annotation
```

secara default.

Prioritas:

```text
Peak
Lowest
Major decline
Major recovery
```

Jangan memberi label setiap perubahan kecil.

---

# 41. Highlight Significant Changes

Gunakan derived event:

```typescript
interface ChartEvent {
  interval: number;
  type:
    | "PEAK"
    | "LOW"
    | "RISE"
    | "DROP"
    | "RECOVERY";
  magnitude: number;
}
```

Contoh:

```text
Interval 2
DROP
-28
```

Tetapi threshold event berasal dari configuration.

---

# 42. Performance Curve Interpretation Panel

Jangan langsung menaruh paragraf panjang di dalam chart.

Setelah chart:

```text
Pola Grafik
────────────────────────

Pola utama
Mixed / Fluctuating

Puncak
Interval 12 — 187

Terendah
Interval 2 — 146

Trend teknis
Positive

Variasi
CV 5.69%
```

Kemudian:

```text
Interpretasi
```

dipisahkan ke card berikutnya.

---

# 43. Visual Pattern Summary

Gunakan horizontal timeline:

```text
AWAL                TENGAH                 AKHIR
│────────────────────│──────────────────────│
↓      ↑ ↑           ↑       ↓              →
drop   recovery      peak    decline       stable
```

Ini sangat berguna untuk laporan karena pembaca dapat memahami bentuk grafik tanpa membaca semua angka.

---

# 44. Phase Cards

```text
┌────────────────┐
│ FASE AWAL      │
│ Mean: 162.0    │
│ Trend: naik    │
└────────────────┘

┌────────────────┐
│ FASE TENGAH    │
│ Mean: 171.2    │
│ Peak: 187      │
└────────────────┘

┌────────────────┐
│ FASE AKHIR     │
│ Mean: 165.3    │
│ Trend: turun   │
└────────────────┘
```

Label hanya deskriptif.

---

# 45. Dark Mode

Chart harus tetap readable.

Jangan menggunakan warna hard-coded.

Gunakan:

```css
[data-theme="light"] {
  --chart-performance: ...;
  --chart-mean: ...;
  --chart-trend: ...;
  --chart-grid: ...;
}

[data-theme="dark"] {
  --chart-performance: ...;
  --chart-mean: ...;
  --chart-trend: ...;
  --chart-grid: ...;
}
```

Pastikan:

```text
contrast ratio
axis readability
tooltip readability
legend readability
```

---

# 46. Accessibility

Wajib:

```text
aria-label
keyboard focus
screen reader summary
sufficient contrast
```

Contoh:

```tsx
<section
  aria-label="Grafik performa Tes Pauli"
>
```

Tambahkan text summary:

```text
Grafik menunjukkan 15 dari 20 interval.
Performa tertinggi 187 pada interval 12.
Performa terendah 146 pada interval 2.
```

Chart tidak boleh menjadi satu-satunya sumber informasi.

---

# 47. Responsive Design

Desktop:

```text
chart height = 420–480px
```

Tablet:

```text
height = 360–420px
```

Mobile:

```text
height = 300–360px
```

Pada mobile:

```text
horizontal overflow
```

harus dihindari.

Jika label interval terlalu rapat:

```text
show every 2 interval
```

tetapi tooltip tetap menyediakan semua interval.

---

# 48. Dashboard vs Report

## Dashboard

Fokus:

```text
summary
trend
peak
current pattern
```

## Full Report

Fokus:

```text
complete curve
mean
all intervals
error
correction
deviation
phase analysis
technical statistics
```

## PDF

Fokus:

```text
static
print-safe
high resolution
no hover dependency
```

---

# 49. PDF Rendering

Untuk PDF jangan bergantung pada:

```text
browser screenshot
```

Jika memungkinkan gunakan:

```text
SVG chart
```

karena lebih tajam.

Pipeline:

```text
Analysis Result
      ↓
Chart View Model
      ↓
SVG
      ↓
PDF Renderer
```

---

# 50. Export SVG

Button:

```text
[Export SVG]
```

Nama:

```text
PAULI-{participantId}-performance-curve.svg
```

Pastikan metadata:

```text
assessmentVersion
reportVersion
generatedAt
```

tidak bocor sebagai data sensitif yang tidak diperlukan.

---

# 51. Export PNG

Gunakan:

```text
2x DPR
```

atau minimal:

```text
1600px width
```

untuk laporan.

Jangan gunakan screenshot DOM beresolusi rendah.

---

# 52. Print Layout

Saat print:

```css
@media print {
  .chart-toolbar {
    display: none;
  }

  .chart-card {
    break-inside: avoid;
  }
}
```

Chart harus tidak terpotong di tengah halaman.

---

# 53. Performance

Chart harus:

```text
lazy-loaded
```

jika berada di bawah fold.

Gunakan:

```text
dynamic import
```

untuk library chart yang browser-only.

Jangan mengirim library chart besar ke halaman yang tidak memerlukannya.

---

# 54. Server/Client Boundary Next.js

Jika menggunakan Next.js App Router:

```text
Server Component
      ↓
fetch analysis result
      ↓
Chart View Model
      ↓
Client Chart Component
```

Chart component:

```tsx
"use client";
```

Server tidak perlu mengirim raw answer key.

---

# 55. Security

Client hanya menerima:

```text
chart-safe metrics
```

Jangan mengirim:

```text
answer key
scoring rules rahasia
norm table penuh
interpretation rules
```

ke browser jika tidak diperlukan.

---

# 56. API Data untuk Chart

Contoh:

```json
{
  "performance": [
    { "interval": 1, "value": 174 },
    { "interval": 2, "value": 146 },
    { "interval": 3, "value": 167 }
  ],

  "mean": 167.33,

  "peak": {
    "value": 187,
    "positions": [12]
  },

  "lowest": {
    "value": 146,
    "positions": [2]
  },

  "trend": {
    "slope": 0.66,
    "intercept": 162.4,
    "type": "POSITIVE"
  },

  "dataStatus": {
    "expected": 20,
    "available": 15,
    "missing": 5
  }
}
```

---

# 57. Chart State Machine

```text
LOADING
   ↓
READY
   │
   ├── PARTIAL
   │
   ├── MISMATCH
   │
   └── INVALID
```

Jangan membuat chart jika:

```text
INVALID
```

Tampilkan validation error.

---

# 58. Unit Test

Minimal:

```text
renders 20 intervals
renders partial data
does not connect null points
renders mean
renders peak
renders lowest
renders trend
supports multiple peaks
supports multiple lows
handles empty data
handles zero mean
handles negative/invalid values
```

---

# 59. Visual Regression Test

Gunakan screenshot test untuk:

```text
desktop light
desktop dark
tablet
mobile
partial data
full data
peak annotation
multiple peaks
mismatch state
```

Contoh:

```text
Playwright
+
Chromium screenshot
```

Pastikan perubahan CSS tidak merusak grafik.

---

# 60. Acceptance Criteria

Grafik dinyatakan selesai jika:

- [ ] Kurva performance tampil.
- [ ] 20 interval didukung.
- [ ] Data `null` tidak dianggap 0.
- [ ] Mean line tampil.
- [ ] Peak marker tampil.
- [ ] Lowest marker tampil.
- [ ] Trend line dapat tampil.
- [ ] Tooltip tersedia.
- [ ] Phase awal/tengah/akhir tersedia.
- [ ] Partial data terlihat jelas.
- [ ] Mismatch terlihat jelas.
- [ ] Dark mode bekerja.
- [ ] Mobile responsive.
- [ ] Accessibility tersedia.
- [ ] PDF tidak terpotong.
- [ ] SVG export tersedia jika fitur export diaktifkan.
- [ ] Tidak ada calculation logic di chart component.
- [ ] Chart menerima View Model.
- [ ] Semua warna menggunakan design token.
- [ ] Tidak ada hard-coded normatif interpretation.
- [ ] Tidak ada data palsu untuk interval kosong.

---

# 61. OpenCode Implementation Workflow

OpenCode harus mengerjakan dengan urutan:

```text
STEP 1
Inspect existing repository

↓

STEP 2
Find existing chart library

↓

STEP 3
Find existing design system

↓

STEP 4
Find Pauli scoring/analysis service

↓

STEP 5
Create PauliChartViewModel

↓

STEP 6
Create chart components

↓

STEP 7
Create main performance chart

↓

STEP 8
Add mean / peak / lowest / trend

↓

STEP 9
Add tooltip

↓

STEP 10
Add secondary charts

↓

STEP 11
Add partial/mismatch states

↓

STEP 12
Responsive + dark mode

↓

STEP 13
Accessibility

↓

STEP 14
PDF/SVG export

↓

STEP 15
Unit tests

↓

STEP 16
Visual regression

↓

STEP 17
Final QA
```

---

# 62. Instruksi Khusus untuk OpenCode

Gunakan instruksi berikut sebagai prompt implementasi:

```text
You are implementing the Pauli Graph Visualization module.

FIRST:
Inspect the existing repository before changing anything.

Do not create a new charting library or design system if the project already has one.

Locate:
- existing assessment modules
- existing Pauli scoring service
- existing chart components
- existing design tokens
- existing report components
- existing PDF renderer
- existing test framework

ARCHITECTURE:
Raw Assessment Data
→ Server-side Scoring
→ Analysis Result
→ Chart View Model
→ React Chart Components

RULES:
1. Do not calculate psychological interpretation inside chart components.
2. Do not calculate norms inside chart components.
3. Do not calculate scoring from raw answers in the browser.
4. Do not hard-code normative thresholds in UI.
5. Do not convert null/missing interval data to zero.
6. Do not invent missing intervals.
7. Keep actual performance curve separate from trend line.
8. Render mean as a reference line.
9. Highlight maximum and minimum values.
10. Support multiple maximum/minimum positions.
11. Support incomplete sessions.
12. Show data validation status.
13. Use existing design tokens.
14. Do not hard-code chart colors.
15. Keep chart components reusable.
16. Make the chart responsive.
17. Support light/dark theme.
18. Add accessible text summary.
19. Keep calculation logic server-side.
20. Add tests before declaring completion.

PRIMARY CHART:
Create PauliPerformanceChart.

Required visual layers:
- actual performance line
- mean reference line
- trend line
- peak marker
- lowest marker
- tooltip
- interval axis
- performance axis

SECONDARY CHARTS:
- error
- correction
- deviation
- speed
- accuracy
- speed × accuracy matrix

DATA:
Expected intervals = 20.
Default interval duration = 3 minutes.
Total duration = 60 minutes.

However:
Do not hard-code these values inside chart components.
Read them from assessment configuration.

MISSING DATA:
If interval 16–20 is missing:
- preserve null
- do not draw zero
- show partial data status
- do not fabricate a curve

VALIDATION:
If calculated total differs from source total:
- show mismatch state
- do not hide the discrepancy

DESIGN:
The visual language must be professional, minimal, assessment-oriented, and data-centric.
Avoid decorative graphics.

DELIVERABLE:
Implement the module in the repository's existing architecture.
Reuse existing components and tokens.
Do not introduce duplicate utilities.
Do not create parallel scoring logic.
Run tests and report changed files and validation results.
```

---

# 63. Final Visual Architecture

```text
                   PAULI REPORT
                        │
                        ▼
                EXECUTIVE SUMMARY
                        │
                        ▼
                PERFORMANCE CURVE
                        │
        ┌───────────────┼───────────────┐
        ▼               ▼               ▼
      MEAN            PEAK            LOWEST
        │               │               │
        └───────────────┼───────────────┘
                        ▼
                    TREND
                        │
                        ▼
                PHASE ANALYSIS
          ┌─────────────┼─────────────┐
          ▼             ▼             ▼
        EARLY         MIDDLE          LATE
          │             │             │
          └─────────────┼─────────────┘
                        ▼
              SECONDARY ANALYTICS
       ┌─────────┬─────────┬─────────┐
       ▼         ▼         ▼         ▼
     ERROR   CORRECTION  SPEED   ACCURACY
                        │
                        ▼
               SPEED × ACCURACY
                        │
                        ▼
                  INTERPRETATION
                        │
                        ▼
              PROFESSIONAL REVIEW
```

---

# 64. Prinsip Penting untuk Hasil Profesional

Jadikan grafik sebagai **alat membaca pola**, bukan sekadar dekorasi.

Acuan sebelumnya menetapkan bahwa bentuk grafik dapat dideskripsikan sebagai meningkat, menurun, stabil, fluktuatif, puncak awal, puncak tengah, puncak akhir, atau pola campuran. fileciteturn0file0L120-L148

Analisis fase juga perlu memisahkan fase awal, tengah, dan akhir serta menghindari penyamaan langsung perubahan grafik dengan kondisi medis atau diagnosis kelelahan. fileciteturn0file0L150-L175

Karena itu implementasi harus menjaga:

```text
GRAPH
  ↓
STATISTICAL PATTERN
  ↓
DESCRIPTIVE ANALYSIS
  ↓
NORM (jika tersedia)
  ↓
PROFESSIONAL INTERPRETATION
```

bukan:

```text
GRAPH
  ↓
AUTOMATIC PSYCHOLOGICAL DIAGNOSIS
```

---

# 65. Definition of Done — OpenCode

```text
[ ] Existing repository inspected
[ ] Existing chart library reused
[ ] Existing design system reused
[ ] Pauli data adapter created
[ ] Chart View Model created
[ ] Main performance chart created
[ ] Mean line implemented
[ ] Peak implemented
[ ] Lowest implemented
[ ] Trend implemented
[ ] Tooltip implemented
[ ] Partial data implemented
[ ] Validation mismatch implemented
[ ] Error chart implemented
[ ] Correction chart implemented
[ ] Deviation chart implemented
[ ] Speed chart implemented
[ ] Accuracy chart implemented
[ ] Speed × Accuracy implemented
[ ] Responsive implemented
[ ] Dark mode implemented
[ ] Accessibility implemented
[ ] PDF rendering validated
[ ] SVG/PNG export validated if required
[ ] Unit tests passed
[ ] Visual regression passed
[ ] No duplicated scoring logic
[ ] No hard-coded normative interpretation
[ ] No fabricated missing data
[ ] Production build passed
```

## END
