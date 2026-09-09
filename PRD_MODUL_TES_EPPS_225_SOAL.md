# PRD --- Modul Tes EPPS

> **Basis sumber:** *EBOOK_TES_EPPS (1).pdf* yang diberikan pengguna.
> Isi soal 1--225 dipertahankan berdasarkan sumber; nomor 28 memiliki
> label B yang tidak tercetak pada teks PDF, sehingga label B dilengkapi
> dari kalimat yang terlihat pada halaman sumber.
> fileciteturn2file0L1-L426

## 1. Ringkasan Produk

Modul ini mengimplementasikan **EPPS (Edwards Personal Preferences
Schedule)** sebagai tes pilihan paksa (*forced choice*) yang terdiri
dari 225 pasangan pernyataan. Peserta memilih tepat satu opsi, A atau B,
pada setiap nomor. Sumber menyatakan waktu pengerjaan sekitar 40--60
menit dan menekankan bahwa tidak boleh ada pasangan yang dilewati.
fileciteturn2file0L1-L426

### 1.1 Tujuan Modul

-   Menyajikan 225 pasangan pernyataan EPPS secara digital.
-   Merekam satu pilihan A/B untuk setiap nomor.
-   Mencegah soal terlewati dan pilihan ganda ganda.
-   Menyimpan waktu mulai, waktu selesai, durasi, status pengerjaan, dan
    jawaban.
-   Menjalankan validasi konsistensi berdasarkan 15 pasangan yang
    ditentukan sumber.
-   Menyiapkan mesin skoring 15 kebutuhan/personality variable.
-   Menghasilkan profil skor, persentil, interpretasi, dan laporan.
-   Memisahkan **data soal**, **kunci skoring**, dan **algoritme** agar
    dapat diperbarui oleh administrator/psikolog berwenang.

## 2. Dasar Instrumen dari Sumber

Sumber menyebutkan bahwa EPPS mengukur kebutuhan khusus yang
diklasifikasikan Edwards ke dalam 15 golongan. Lima belas kebutuhan
tersebut adalah Achievement, Deference, Order, Exhibition, Autonomy,
Affiliation, Intraception, Succorance, Dominance, Abasement, Nurturance,
Change, Endurance, Heterosexuality, dan Aggression.
fileciteturn2file4L1-L25

  -----------------------------------------------------------------------
  Kode                    Variabel                Ringkasan dari sumber
  ----------------------- ----------------------- -----------------------
  ACH                     Achievement             Kebutuhan untuk
                                                  berprestasi

  DEF                     Deference               Kebutuhan untuk
                                                  menerima
                                                  arahan/menyesuaikan
                                                  diri

  ORD                     Order                   Kebutuhan untuk bekerja
                                                  secara teratur dan
                                                  terencana

  EXH                     Exhibition              Kebutuhan untuk
                                                  menonjolkan diri/pusat
                                                  perhatian

  AUT                     Autonomy                Kebutuhan untuk berdiri
                                                  sendiri

  AFF                     Affiliation             Kebutuhan untuk
                                                  bersekutu dengan orang
                                                  lain

  INT                     Intraception            Kebutuhan untuk
                                                  memahami motif dan
                                                  perasaan

  SUC                     Succorance              Kebutuhan untuk
                                                  mendapatkan
                                                  bantuan/dukungan

  DOM                     Dominance               Kebutuhan untuk
                                                  memimpin/mempengaruhi

  ABA                     Abasement               Kebutuhan untuk
                                                  mengalah/menerima
                                                  kesalahan

  NUR                     Nurturance              Kebutuhan untuk
                                                  menolong/merawat orang
                                                  lain

  CHG                     Change                  Kebutuhan untuk
                                                  perubahan/hal baru

  END                     Endurance               Kebutuhan untuk
                                                  bertahan dan
                                                  menyelesaikan tugas

  HET                     Heterosexuality         Kebutuhan terkait
                                                  interaksi dengan lawan
                                                  jenis

  AGG                     Aggression              Kebutuhan untuk
                                                  menyerang/menentang
  -----------------------------------------------------------------------

### 2.1 Ketentuan Pengerjaan

-   Jumlah pasangan: **225**.
-   Respons: **A atau B**, tepat satu pilihan per pasangan.
-   Waktu rujukan sumber: **40--60 menit**; pembatasan waktu disebut
    tidak mutlak dan tujuan utamanya adalah ketelitian serta
    kelengkapan. fileciteturn2file0L1-L426
-   Peserta memilih pernyataan yang paling menggambarkan dirinya saat
    ini, bukan jawaban yang dianggap ideal/wajar.
    fileciteturn2file0L1-L426
-   Tidak ada jawaban benar/salah menurut instruksi sumber.

## 3. Aktor dan Hak Akses

  -----------------------------------------------------------------------
  Aktor                               Hak
  ----------------------------------- -----------------------------------
  Peserta                             Membuka instruksi, mengerjakan
                                      soal, menyimpan jawaban, submit,
                                      melihat status pengerjaan sesuai
                                      konfigurasi.

  Psikolog/Assessor                   Melihat hasil, validitas, profil 15
                                      variabel, dan laporan.

  Admin Modul                         CRUD bank soal, konfigurasi sesi,
                                      norma/persentil, scoring key, versi
                                      instrumen, dan monitoring.

  Auditor                             Melihat audit trail tanpa mengubah
                                      hasil.
  -----------------------------------------------------------------------

## 4. Alur Bisnis

``` text
Draft/Publish Instrumen
        ↓
Registrasi / Penugasan Peserta
        ↓
Tampilan Instruksi
        ↓
Mulai Tes
        ↓
Soal 1 → 2 → ... → 225
        ↓
Validasi 225 jawaban
        ↓
Submit & Lock
        ↓
Validasi Konsistensi
        ↓
Skoring 15 Variabel
        ↓
Konversi Raw Score → Persentil
        ↓
Interpretasi & Laporan
```

## 5. Fitur Fungsional

### 5.1 Manajemen Instrumen

-   Menyimpan nama instrumen, versi, sumber, status
    Draft/Published/Archived.
-   Menyimpan 225 item dalam urutan tetap.
-   Setiap item memiliki opsi A dan B.
-   Perubahan item setelah instrumen dipublikasikan harus membuat versi
    baru agar hasil lama tetap reproducible.

### 5.2 Pelaksanaan Tes

-   Halaman instruksi sebelum tes dimulai.
-   Timer durasi sesi.
-   Navigasi nomor soal.
-   Indikator progress 0--225.
-   Status tiap nomor: belum dijawab/dijawab.
-   Auto-save setiap perubahan jawaban.
-   Resume sesi jika koneksi terputus, sesuai kebijakan aplikasi.
-   Submit hanya jika seluruh 225 nomor sudah dijawab.

### 5.3 Validasi Jawaban

-   Nilai respons hanya boleh `A` atau `B`.
-   Satu item hanya memiliki satu respons.
-   Tidak boleh ada null pada saat submit.
-   Jawaban setelah submit tidak boleh diubah.
-   Server wajib mengulang validasi; validasi frontend saja tidak cukup.

### 5.4 Skoring

-   Menghitung skor 15 variabel dari respons A/B menggunakan scoring key
    versi instrumen.
-   Menyimpan raw score per variabel.
-   Menyimpan persentil berdasarkan norma yang dipilih.
-   Menghasilkan profil/radar/bar chart.
-   Menghitung total skor dan melakukan sanity check.
-   Sumber memberi contoh bahwa jumlah skor keseluruhan kolom S harus
    tepat 210. fileciteturn2file0L73-L90

### 5.5 Validitas Konsistensi

-   Bandingkan 15 pasangan nomor: 1--151, 26--101, 51--201, 7--157,
    32--107, 57--207, 13--163, 38--113, 63--213, 19--169, 44--119,
    69--219, 25--175, 50--125, 75--225.
-   Hitung jumlah pasangan yang konsisten sesuai aturan scoring yang
    dikonfigurasi.
-   Sumber menyebut nilai tertinggi 15 dan nilai di bawah 10 dianggap
    meragukan/tidak perlu diinterpretasi. fileciteturn2file0L91-L113
-   Simpan detail pasangan yang konsisten/tidak konsisten untuk audit.

### 5.6 Laporan

-   Identitas peserta.
-   Versi instrumen dan norma.
-   Tanggal dan durasi pengerjaan.
-   Status validitas/konsistensi.
-   Raw score 15 variabel.
-   Persentil 15 variabel.
-   Kategori profil.
-   Grafik profil.
-   Narasi interpretasi hanya ditampilkan jika memenuhi aturan validitas
    yang dikonfigurasi.
-   PDF/print-ready report.

## 6. Mesin Skoring

### 6.1 Prinsip Implementasi

Sumber menjelaskan perhitungan manual dengan menghitung pilihan A pada
baris (`r`) dan pilihan B pada kolom (`c`), kemudian menjumlahkannya
menjadi `s`. Skor tertinggi pada kolom `s` adalah 28 dan total seluruh
`s` adalah 210. fileciteturn2file0L73-L90

Untuk aplikasi, disarankan menggunakan **scoring key ter-versioning**.
Jangan menanamkan mapping A/B → variabel secara hard-code di UI.

> **Catatan penting:** PDF yang diberikan menjelaskan prosedur skoring
> dan 15 variabel, tetapi pada bagian teks yang tersedia tidak memuat
> tabel lengkap mapping 225 pasangan A/B ke 15 variabel secara
> eksplisit. Karena itu PRD ini tidak mengarang kunci skoring.
> `scoring_key` harus diisi/ditetapkan oleh pemegang norma atau psikolog
> yang berwenang sebelum mode produksi diaktifkan.

### 6.2 Pseudocode

``` text
assert answers.count == 225
assert every answer in {A, B}

for each item in 1..225:
    selected_option = answers[item]
    scale = scoring_key[instrument_version][item][selected_option]
    raw_score[scale] += 1

for each scale in 15_scales:
    percentile[scale] = percentile_norm[population][raw_score[scale]]

consistency = calculate_consistency(answers, consistency_pairs)
if consistency < configured_threshold:
    interpretation_status = 'MERAGUKAN'
else:
    interpretation_status = 'DAPAT_DIINTERPRETASI'
```

### 6.3 Norma Persentil

Sumber memberikan contoh kategori persentil pada laporan:
`≥95 = Sangat tinggi`, `90–94 = Tinggi`, `16–89 = Rata-rata`,
`5–15 = Rendah`, `≤4 = Sangat Rendah`. Norma harus disimpan sebagai
konfigurasi karena contoh sumber juga menunjukkan penggunaan norma
berdasarkan kelompok tertentu. fileciteturn2file3L1-L20

## 7. Model Data

### 7.1 `instruments`

``` json
{
  "id": "epps",
  "name": "EPPS",
  "full_name": "Edwards Personal Preferences Schedule",
  "version": "1.0",
  "source": "EBOOK_TES_EPPS (1).pdf",
  "item_count": 225,
  "status": "published",
  "duration_min": 40,
  "duration_max": 60,
  "scoring_key_version": "pending",
  "norm_version": "pending"
}
```

### 7.2 `epps_items`

``` json
{
  "item_no": 1,
  "option_a": "Saya ...",
  "option_b": "Saya ...",
  "active": true,
  "source_page": 12,
  "scoring_key": {
    "A": null,
    "B": null
  }
}
```

### 7.3 `test_sessions`

``` json
{
  "session_id": "uuid",
  "participant_id": "uuid",
  "instrument_id": "epps",
  "instrument_version": "1.0",
  "started_at": "ISO-8601",
  "submitted_at": null,
  "duration_seconds": 0,
  "status": "in_progress",
  "answered_count": 0,
  "consistency_score": null,
  "validity_status": "pending",
  "score_status": "pending"
}
```

### 7.4 `test_answers`

``` json
{
  "session_id": "uuid",
  "item_no": 1,
  "answer": "A",
  "answered_at": "ISO-8601"
}
```

### 7.5 `epps_results`

``` json
{
  "session_id": "uuid",
  "consistency": 12,
  "validity_status": "valid",
  "scores": {
    "ACH": {"raw": 17, "percentile": 84},
    "DEF": {"raw": 9, "percentile": 21}
  },
  "total_raw": 210,
  "norm_version": "..."
}
```

## 8. API Contract

  --------------------------------------------------------------------------------------------------
  Method                  Endpoint                                           Fungsi
  ----------------------- -------------------------------------------------- -----------------------
  GET                     `/api/epps/instructions`                           Ambil instruksi

  GET                     `/api/epps/items`                                  Ambil 225 soal

  POST                    `/api/epps/session`                                Buat sesi

  PUT                     `/api/epps/session/{id}/answer`                    Simpan jawaban

  POST                    `/api/epps/session/{id}/submit`                    Submit & lock

  GET                     `/api/epps/session/{id}/result`                    Ambil hasil

  GET                     `/api/epps/session/{id}/report`                    Generate laporan

  GET                     `/api/epps/instruments/{version}/scoring-status`   Status kunci skoring
  --------------------------------------------------------------------------------------------------

### 8.1 Response Submit

``` json
{
  "success": true,
  "session_id": "uuid",
  "answered_count": 225,
  "consistency_score": 12,
  "validity_status": "valid",
  "score_status": "calculated"
}
```

## 9. UI/UX

### Halaman

1.  **Landing/Instruction** --- identitas instrumen, tujuan, instruksi,
    durasi.
2.  **Test Runner** --- dua kartu A/B, tombol pilih, nomor soal,
    progress, timer.
3.  **Review** --- grid 1--225 dengan status terjawab/belum.
4.  **Submit Confirmation** --- jumlah jawaban dan peringatan bahwa
    setelah submit jawaban dikunci.
5.  **Result** --- validitas, skor, persentil, grafik.
6.  **Report** --- laporan lengkap.

### Rekomendasi interaksi

-   Jangan menampilkan indikator benar/salah.
-   Jangan memberikan feedback psikologis selama pengerjaan.
-   Opsi A/B harus memiliki visual yang seimbang.
-   Hindari default answer.
-   Jika peserta menekan Next tanpa jawaban, tampilkan peringatan dan
    jangan menganggap kosong sebagai pilihan.

## 10. Keamanan dan Integritas

-   RBAC untuk peserta, assessor, admin, auditor.
-   Audit trail untuk start, answer, change answer, submit, scoring,
    report view/export.
-   Server-side locking setelah submit.
-   Simpan versi instrumen, scoring key, dan norma yang digunakan pada
    setiap hasil.
-   Enkripsi data saat transit dan saat tersimpan sesuai standar
    aplikasi.
-   Jangan mengirim scoring key lengkap ke browser peserta.
-   Batasi akses hasil psikologis hanya untuk role berwenang.
-   Tambahkan checksum/version hash pada hasil untuk memastikan
    reproducibility.

## 11. Acceptance Criteria

-   [ ] Sistem memuat tepat 225 pasangan.
-   [ ] Nomor 1--225 berurutan tanpa duplikasi.
-   [ ] Setiap pasangan memiliki A dan B.
-   [ ] Nomor 28 diberi penanda khusus bahwa label B dilengkapi dari isi
    sumber.
-   [ ] Peserta tidak dapat submit jika jumlah jawaban \<225.
-   [ ] Semua jawaban tersimpan dengan timestamp.
-   [ ] Setelah submit, jawaban tidak dapat diubah.
-   [ ] Sistem menghitung consistency score berdasarkan 15 pasangan
    konfigurasi.
-   [ ] Sistem tidak menginterpretasi hasil jika consistency berada di
    bawah threshold yang dikonfigurasi.
-   [ ] Sistem menghitung 15 raw score setelah scoring key resmi
    tersedia.
-   [ ] Total score sanity check dapat diverifikasi.
-   [ ] Hasil menyimpan instrument version, scoring key version, dan
    norm version.

## 12. Daftar Pasangan Konsistensi

    No   Item 1   Item 2
  ---- -------- --------
     1        1      151
     2       26      101
     3       51      201
     4        7      157
     5       32      107
     6       57      207
     7       13      163
     8       38      113
     9       63      213
    10       19      169
    11       44      119
    12       69      219
    13       25      175
    14       50      125
    15       75      225

## 13. Bank Soal EPPS 1--225

> Pernyataan berikut ditranskripsikan dari halaman soal pada PDF sumber.
> Tidak ada jawaban benar/salah yang ditentukan di bank soal.

### 1

-   **A.** Saya suka menolong teman-teman saya, apabila mereka dalam
    kesulitan.
-   **B.** Saya ingin melakukan apa saja sebaik mungkin.

### 2

-   **A.** Saya ingin mengetahui bagimana pandangan orang-orang besar,
    mengenai berbagai masalah yang menarik perhatian saya.
-   **B.** Saya ingin menyelesaikan sesuatu yang sangat penting artinya.

### 3

-   **A.** Saya menghendaki bahwa setiap pekerjaan tulis saya teliti,
    rapi dan tersusun dengan baik.
-   **B.** Saya ingin menjadi seorang ahli yang diakui dalam suatu
    pekerjaan, jabatan atau bidang yang khusus.

### 4

-   **A.** Saya suka menceritakan cerita-cerita yang lucu dan
    lelucon-lelucon waktu pesta.
-   **B.** Saya ingin menulis roman atau sandiwara yang hebat.

### 5

-   **A.** Saya ingin dapat berbuat sekehendak hati saya.
-   **B.** Saya ingin bisa mengatakan bahwa saya telah melakukan dengan
    baik suatu pekerjaan yang sulit.

### 6

-   **A.** Saya ingin dapat memecahkan teka-teki dan persoalan-persoalan
    yang sukar bagi orang lain.
-   **B.** Saya suka mengikuti petunjuk-petunjuk dan melakukan apa yang
    diharapkan orang lain dari saya.

### 7

-   **A.** Saya ingin mengalami pembaharuan dan perubahan dalam
    kehidupan saya sehari- hari.
-   **B.** Saya suka menyatakan kepada atasan saya bahwa mereka telah
    melakukan sesuatu pekerjaan yang baik, apabila menurut pendapat saya
    memang demikian adanya.

### 8

-   **A.** Saya suka merencanakan dan mengatur detail-detail dari setiap
    pekerjaan yang harus saya lakukan.
-   **B.** Saya suka mengikuti petunjuk-petunjuk dan melakukan apa yang
    diharapkan orang dari diri saya.

### 9

-   **A.** Saya ingin orang-orang memperhatikan dan memberikan komentar
    mengenai penampilan saya di depan umum.
-   **B.** Saya suka membaca riwayat hidup orang-orang besar.

### 10

-   **A.** Saya suka mengelakkan situasi-situasi yang mengharapkan saya
    melakukan hal-hal dengan cara konvensional (kebiasaan yang umum
    dilakukan orang).
-   **B.** Saya suka membaca riwayat hidup orang-orang besar. CONTOH
    SOAL

### 11

-   **A.** Saya ingin menjadi seorang ahli yang diakui dalam suatu
    pekerjaan, jabatan atau bidang khusus.
-   **B.** Sebelum memulai sesuatu pekerjaan saya ingin pekerjaan itu
    teratur dan terencanakan.

### 12

-   **A.** Saya ingin mengetahui bagaimana pandangan orang-orang
    besar/ahli, mengenai berbagai masalah yang menarik perhatian saya.
-   **B.** Jika saya akan bepergian, saya senang apabila segala
    sesuatunya telah direncanakan sebelumnya.

### 13

-   **A.** Saya suka menyelesaikan setiap pekerjaan atau tugas yang
    telah saya mulai.
-   **B.** Saya ingin barang-barang saya tersusun rapi dan teratur di
    atas meja atau di dalam ruang kerja saya.

### 14

-   **A.** Saya suka bercerita kepada orang-orang lain tentang
    petualangan-petualangan saya dan hal-hal aneh yang pernah saya
    alami.
-   **B.** Saya suka makan saya teratur dan ada waktu-waktu tertentu
    untuk makan.

### 15

-   **A.** Saya ingin tidak tergantung dari orang lain dalam menentukan
    apa yang akan saya lakukan.
-   **B.** Saya ingin barang-barang saya tersusun rapi dan teratur di
    atas meja atau di dalam ruang kerja saya.

### 16

-   **A.** Saya ingin bisa mengerjakan segala sesuatu lebih baik
    daripada orang-orang lain.
-   **B.** Saya suka menceritakan cerita-cerita lucu dan lelucon-lelucon
    waktu pesta.

### 17

-   **A.** Saya suka mengikuti adat-istiadat dan menghindarkan melakukan
    hal-hal yang mungkin dianggap tidak wajar oleh orang-orang yang saya
    hormati.
-   **B.** Saya suka berbicara tentang hal-hal yang telah saya capai.

### 18

-   **A.** Saya ingin agar hidup saya teratur sedemikian rupa, sehingga
    berjalan lancar dan tanpa banyak perubahan-perubahan dalam rencana
    saya.
-   **B.** Saya suka bercerita kepada orang-orang lain tentang
    petualangan-petualangan saya dan hal-hal aneh yang pernah saya
    alami.

### 19

-   **A.** Saya suka membaca buku-buku dan sandiwara, terutama yang
    berkisar sekitar masalah seks.
-   **B.** Saya suka menjadi pusat perhatian, apabila saya ada di dalam
    suatu kelompok.

### 20

-   **A.** Saya suka mengecam orang-orang yang kedudukannya memegang
    kekuasaan.
-   **B.** Saya suka menggunakan kata-kata yang maknanya seringkali
    tidak diketahui oleh orang lain.

### 21

-   **A.** Saya suka menyelesaikan tugas-tugas yang dianggap orang lain
    sebagai tugas yang membutuhkan keterampilan dan usaha.
-   **B.** Saya ingin dapat berbuat sekehendak hati saya.

### 22

-   **A.** Saya suka memuji orang yang saya kagumi.
-   **B.** Saya ingin merasa bebas untuk melakukan apa yang saya
    kehendaki.

### 23

-   **A.** Saya suka menyimpan surat-surat, bon-bon, dan kertas-kertas
    lain secara tersusun rapi dan menurut sistem tertentu.
-   **B.** Saya ingin tidak tergantung dari orang lain dalam menentukan
    apa yang akan saya lakukan.

### 24

-   **A.** Saya suka mengajukan pertanyaan-pertanyaan yang menurut saya
    tidak seorangpun akan dapat menjawabnya.
-   **B.** Saya suka mengecam orang-orang yang kedudukannya memegang
    kekuasaan.

### 25

-   **A.** Saya menjadi sedemikian marahnya, sehingga rasanya ingin
    melemparkan dan merusak barang-barang.
-   **B.** Saya suka mengelakkan tanggung jawab dan kewajiban-kewajiban.

### 26

-   **A.** Saya ingin berhasil dalam apa yang saya lakukan.
-   **B.** Saya suka membuat teman-teman baru.

### 27

-   **A.** Saya suka mengikuti petunjuk-petunjuk dan melakukan apa yang
    diharapkan orang dari diri saya.
-   **B.** Saya ingin mempunyai ikatan perasaan yang kuat dengan teman
    teman saya.

### 28

-   **A.** Saya menghendaki bahwa setiap pekerjaan tulis saya teliti,
    rapi dan tersusun dengan baik.
-   **B.** Saya ingin membuat teman sebanyak mungkin.

### 29

-   **A.** Saya suka menceritakan cerita-cerita lucu dan lelucon-lelucon
    waktu pesta.
-   **B.** Saya suka berkirim surat pada teman-teman saya.

### 30

-   **A.** Saya ingin berbuat sekehendak hati saya.
-   **B.** Saya suka dalam melakukan atau menjalani segala sesuatu
    bersama-sama dengan teman-teman.

### 31

-   **A.** Saya ingin dapat memecahkan teka teki dan persoalan-persoalan
    yang sukar bagi orang lain.
-   **B.** Saya suka menilai orang berdasarkan sebab-sebab mengapa
    mereka melakukan sesuatu, bukan berdasar apa yang sesungguhnya
    mereka lakukan.

### 32

-   **A.** Saya suka menerima pimpinan dari orang-orang yang saya
    kagumi.
-   **B.** Saya ingin memahami bagimana perasaan teman-teman saya dalam
    menghadapi berbagai masalah.

### 33

-   **A.** Saya suka makan saya teratur dan ada waktu-waktu tertentu
    untuk makan.
-   **B.** Saya suka mempelajari dan menganalisa tingkah laku
    orang-orang lain.

### 34

-   **A.** Saya suka mengatakan hal yang dianggap lucu dan cerdas oleh
    orang lain.
-   **B.** Saya suka untuk menempatkan diri saya ditempat orang lain,
    dan membayangkan bagaimana perasaan saya apabila saya dalam keadaan
    atau situasi yang sama.

### 35

-   **A.** Saya ingin merasa bebas untuk melakukan apa yang saya
    kehendaki.
-   **B.** Saya suka mengamat-amati bagaimana perasaan orang lain dalam
    satu keadaan tertentu.

### 36

-   **A.** Saya suka menyelesaikan tugas-tugas yang dianggap orang lain
    sebagai tugas yang membutuhkan keterampilan dan usaha.
-   **B.** Saya ingin teman-teman saya memberi dorongan-dorongan kepada
    saya bila saya menghadapi kegagalan.

### 37

-   **A.** Dalam merencanakan sesuatu, saya ingin mendapat saran-saran
    dari orang-orang yang pendapatnya saya hormati.
-   **B.** Saya ingin diperlakukan dengan ramah oleh teman-teman saya.

### 38

-   **A.** Saya ingin agar hidup saya teratur sedemikian rupa sehingga
    berjalan lancar dan tanpa banyak perubahan-perubahan dalam rencana
    saya.
-   **B.** Saya ingin teman-teman saya merasa kasihan pada saya apabila
    saya sedang sakit.

### 39

-   **A.** Saya suka menjadi pusat perhatian, apabila syaa ada dalam
    suatu kelompok.
-   **B.** Saya ingin agar teman-teman saya meributkan tentang diri
    saya, apabila mendapatkan cedera atau sakit.

### 40

-   **A.** Saya suka mengelakkan situasi-situasi yang mengharapkan saya
    melakukan hal-hal dengan konvensional (kebiasaan yang umum dilakukan
    orang).
-   **B.** Saya ingin agar teman-teman saya bersimpati terhadap saya dan
    menghibur saya bila saya bersusah hati.

### 41

-   **A.** Saya ingin menulis roman atau sandiwara yang hebat.
-   **B.** Apabila saya bekerja dalam suatu panitia, saya ingin ditunjuk
    atau dipilih sebagai ketuanya.

### 42

-   **A.** Apabila saya berada dalam kelompok saya suka menerima
    pimpinan orang lain dalam memutuskan apa yang akan dilakukan oleh
    kelompok tersebut.
-   **B.** Sedapat mungkin saya ingin membimbing dan mengarahkan
    tindakan atau perbuatan orang lain.

### 43

-   **A.** Saya suka menyimpan surat-surat, bon-bon, dan kertas-kertas
    lainnya secara tersusun rapi dan menurut sistem tertentu.
-   **B.** Saya ingin menjadi salah seorang pemimpin dalam
    organisasi-organisasi atau kelompok-kelompok dimana saya menjadi
    anggotanya.

### 44

-   **A.** Saya suka mengajukan pertanyaan-pertanyaan yang menurut saya
    tidak seorangpun akan dapat menjawabnya.
-   **B.** Saya suka mengatakan pada orang-orang lain bagimana mereka
    harus melakukan pekerjaan mereka.

### 45

-   **A.** Saya suka mengelakkan tanggung jawab dan kewajiban-kewajiban.
-   **B.** Saya senang untuk diminta menyelesaikan
    pertentangan-pertentangan atau perselisihan-perselisihan.

### 46

-   **A.** Saya ingin menjadi ahli yang diakui dalam pekerjaan, jabatan
    atau bidang khusus.
-   **B.** Saya merasa bersalah, apabila saya telah melakukan sesuatu
    yang saya ketahui keliru.

### 47

-   **A.** Saya suka membaca riwayat orang-orang besar.
-   **B.** Saya merasa bahwa saya harus mengakui hal-hal yang telah saya
    lakukan dan saya anggap salah.

### 48

-   **A.** Saya suka merencanakan dan mengatur detail-detail dari setiap
    pekerjaan yang harus saya lakukan.
-   **B.** Bila keadaan kurang menguntungkan bagi saya, maka saya merasa
    bahwa saya harus lebih disalahkan daripada orang lain.

### 49

-   **A.** Saya suka menggunakan kata-kata yang maknanya seringkali
    tidak diketahui oleh orang lain.
-   **B.** Saya merasa bahwa dalam banyak hal, saya kalah bila
    dibandingkan dengan orang- orang lain.

### 50

-   **A.** Saya suka mengecam orang-orang yang kedudukannya memegang
    kekuasaan.
-   **B.** Saya merasa canggung ditengah-tengah orang-orang lain yang
    saya anggap sebagai atasan saya.

### 51

-   **A.** Saya suka melakukan pekerjaan apa saja terbaik mungkin.
-   **B.** Saya suka menolong orang-orang lain, yang tidak begitu
    beruntung apabila dibandingkan dengan keadaan saya.

### 52

-   **A.** Saya ingin mengetahui bagimana pandangan orang-orang besar
    mengenai berbagai masalah yang menarik perhatian saya.
-   **B.** Saya suka bermurah hati terhadap teman teman saya.

### 53

-   **A.** Saya suka membuat rencana sebelum memulai pekerjaan yang
    sulit.
-   **B.** Saya suka memberi pertolongan-pertolongan kecil kepada
    teman-teman saya.

### 54

-   **A.** Saya suka bercerita kepada orang-orang lain tentang
    petualangan-petualangan saya dan hal-hal aneh yang pernah saya
    alami.
-   **B.** Saya ingin teman-teman saya mempercayai saya dan menceritakan
    kesulitan-kesulitan mereka kepada saya.

### 55

-   **A.** Saya suka menyatakan pendapat saya tentang berbagai hal.
-   **B.** Saya suka memaafkan teman-teman saya yang menyakiti hati
    saya.

### 56

-   **A.** Saya ingin bisa mengerjakan segala sesuatu lebih baik
    daripada orang-orang lain.
-   **B.** Saya suka makan di restoran-restoran yang baru atau asing.

### 57

-   **A.** Saya suka mengikuti adat-istiadat dan menghindarkan melakukan
    hal-hal yang mungkin dianggap tidak wajar oleh orang-orang yang saya
    hormati.
-   **B.** Saya suka mengikuti mode-mode baru.

### 58

-   **A.** Sebelum memulai sesuatu pekerjaan saya ingin pekerjaan itu
    teratur dan terencanakan.
-   **B.** Saya suka bepergian melihat-lihat daerah pedalaman.

### 59

-   **A.** Saya ingin orang-orang memperhatikan dan memberikan komentar
    mengenai penampilan saya di depan umum.
-   **B.** Saya suka berkeliling di pedalaman dan tinggal di berbagai
    tempat.

### 60

-   **A.** Saya ingin tidak tergantung dari orang lain dalam menentukan
    apa yang akan saya lakukan.
-   **B.** Saya suka mengerjakan hal-hal yang baru dan berbeda-beda.

### 61

-   **A.** Saya ingin bisa mengatakan bahwa saya telah melakukan dengan
    baik suatu pekerjaan yang sulit.
-   **B.** Saya suka bekerja keras pada tiap pekerjaan yang saya hadapi.

### 62

-   **A.** Saya suka menyatakan kepada atasan saya bahwa mereka telah
    melakukan sesuatu pekerjaan yang baik, apabila menurut pendapat saya
    memang demikian keadaannya.
-   **B.** Saya ingin menyelesaikan pekerjaan satu-persatu sebelum
    memulai yang lainnya.

### 63

-   **A.** Jika saya akan bepergian, saya senang apabila segala
    sesuatunya telah direncanakan sebelumnya..
-   **B.** Saya suka mengerjakan teka-teki atau memecahkan
    persoalan-persoalan sampai selesai.

### 64

-   **A.** Saya kadang-kadang suka melakukan hal-hal hanya untuk melihat
    bagaimana pengaruhnya terhadap orang lain.
-   **B.** Saya suka bertahan menghadapi suatu pekerjaan atau masalah,
    sekalipun tampaknya seolah-olah saya tak akan berhasil.

### 65

-   **A.** Saya suka melakukan hal-hal yang dianggap orang lain tidak
    sesuai dengan adat kebiasaan.
-   **B.** Saya ingin bekerja berjam-jam tanpa diganggu.

### 66

-   **A.** Saya ingin menyelesaikan sesuatu yang sangat penting artinya.
-   **B.** Saya mempunyai keinginan untuk mencium orang yang menarik
    dari lawan jenis saya.

### 67

-   **A.** Saya suka memuji orang yang saya kagumi.
-   **B.** Saya ingin dianggap punya daya tarik ﬁ sik oleh orang-orang
    dari lawan jenis saya.

### 68

-   **A.** Saya ingin barang-barang saya tersusun rapi dan teratur di
    atas meja atau di dalam ruang kerja saya.
-   **B.** Saya mudah jatuh cinta pada seseorang dari lawan jenis saya.

### 69

-   **A.** Saya suka berbicara tentang hal-hal yang saya capai.
-   **B.** Saya suka mendengarkan atau menceritakan lelucon-lelucon yang
    terutama berkisar soal seks.

### 70

-   **A.** Saya ingin melakukan hal-hal dengan cara saya sendiri tanpa
    menghiraukan apa yang mungkin dipikirkan orang lain.
-   **B.** Saya suka membaca buku-buku dan sandiwara, terutama yang
    berkisar sekitar masalah seks.

### 71

-   **A.** Saya ingin menulis roman atau sandiwara yang hebat.
-   **B.** Saya suka menyerang pendirian-pendirian yang bertentangan
    dengan pendirian saya.

### 72

-   **A.** Apabila saya berada dalam kelompok saya suka menerima
    pimpinan orang lain dalam memutuskan apa yang akan dilakukan oleh
    kelompok tersebut.
-   **B.** Saya rasanya ingin mengecam seseorang di muka umum bila orang
    itu patut menerimanya.

### 73

-   **A.** Saya ingin agar hidup saya teratur sedemikian rupa, sehingga
    berjalan lancar dan tanpa banyak perubahan-perubahan dalam rencana
    saya.
-   **B.** Saya menjadi sedemikian marahnya, sehingga rasanya ingin
    melemparkan dan merusak barang-barang.

### 74

-   **A.** Saya suka mengajukan pertanyaan-pertanyaan yang menurut saya
    tidak seorangpun akan dapat menjawabnya.
-   **B.** Saya suka mengatakan kepada orang-orang lain bagimana
    pendapat saya mengenai mereka.

### 75

-   **A.** Saya suka mengelakkan tanggung jawab dan kewajiban-kewajiban.
-   **B.** Saya rasanya ingin memperolok-olok orang-orang yang melakukan
    hal-hal yang saya anggap bodoh.

### 76

-   **A.** Saya ingin loyal terhadap teman-teman saya.
-   **B.** Saya ingin melakukan pekerjaan apa saja sebaik mungkin.

### 77

-   **A.** Saya suka mengamat-amati bagaimana perasaan orang lain dalam
    suatu keadaan tertentu.
-   **B.** Saya ingin bisa mengatakan bahwa saya telah melakukan dengan
    baik sesuatu pekerjaan yang sulit.

### 78

-   **A.** Saya ingin teman-teman memberi dorongan kepada saya bila saya
    menghadapi kegagalan.
-   **B.** Saya ingin berhasil dalam apa yang saya lakukan.

### 79

-   **A.** Saya ingin menjadi salah seorang pemimpin dalam
    organisasi-organisasi atau kelompok-kelompok dimana saya menjadi
    anggotanya.
-   **B.** Saya ingin bisa mengerjakan segala sesuatu lebih baik
    daripada orang-orang lain.

### 80

-   **A.** Bila keadaan kurang menguntungkan bagi saya, maka saya merasa
    bahwa saya harus lebih disalahkan daripada orang lain.
-   **B.** Saya suka memecahkan teka teki dan persoalan-persoalan yang
    sukar bagi orang lain.

### 81

-   **A.** Saya suka melakukan sesuatu untuk teman-teman saya.
-   **B.** Dalam merencanakan sesuatu, saya ingin mendapat saran-saran
    dari orang-orang yang pendapatnya saya hormati.

### 82

-   **A.** Saya suka untuk menempatkan diri saya ditempat orang lain,
    dan membayangkan bagaimana perasaan saya apabila saya dalam keadaan
    atau situasi yang sama.
-   **B.** Saya suka menyatakan kepada atasan saya bahwa mereka telah
    melakukan sesuatu pekerjaan yang baik, apabila menurut pendapat saya
    memang demikian adanya.

### 83

-   **A.** Saya ingin agar teman-teman saya menunjukkan simpati dan
    pengertian bila saya mengalami kesukaran-kesukaran.
-   **B.** Saya suka menerima pempinan dari orang-orang yang saya
    kagumi.

### 84

-   **A.** Apabila saya bekerja dalam suatu panitia, saya ingin ditunjuk
    atau dipilih sebagai ketuanya.
-   **B.** Apabila saya berada dalam kelompok saya suka menerima
    pimpinan orang lain dalam memutuskan apa yang akan dilakukan oleh
    kelompok tersebut.

### 85

-   **A.** Apabila saya melakukan sesuatu hal yang salah, saya merasa
    bahwa untuk itu saya harus dihukum.
-   **B.** Saya suka mengikuti adat-istiadat dan menghindarkan melakukan
    hal-hal yang mungkin dianggap tidak wajar oleh orang-orang yang saya
    hormati.

### 86

-   **A.** Saya suka dalam melakukan atau menjalani segala sesuatu
    bersama-sama dengan teman-teman.
-   **B.** Saya suka membuat perencanaan sebelum mulai pekerjaan yang
    sulit.

### 87

-   **A.** Saya ingin memahami bagimana perasaan teman-teman saya dalam
    menghadapi berbagai masalah.
-   **B.** Jika saya akan bepergian, saya senang apabila segala
    sesuatunya telah direncanakan sebelumnya..

### 88

-   **A.** Saya ingin diperlakukan dengan ramah oleh teman-teman saya.
-   **B.** Sebelum memulai sesuatu pekerjaan saya ingin pekerjaan itu
    teratur dan terencanakan.

### 89

-   **A.** Saya ingin dianggap sebagai pemimpin oleh orang-orang lain.
-   **B.** Saya suka menyimpan surat-surat, bon-bon, dan kertas-kertas
    lain secara tersusun rapi dan menurut sistem tertentu.

### 90

-   **A.** Saya merasa bahwa pilu hati dan kesusahan yang telah saya
    alami, lebih banyak membawa kebaikan daripada kerugian bagi saya.
-   **B.** Saya ingin agar hidup saya teratur sedemikian rupa, sehingga
    berjalan lancar dan tanpa banyak perubahan-perubahan dalam rencana
    saya.

### 91

-   **A.** Saya ingin mempunyai ikatan perasaan yang kuat dengan teman
    teman saya.
-   **B.** Saya suka mengatakan hal yang dianggap lucu dan cerdas oleh
    orang lain.

### 92

-   **A.** Saya suka merenungkan kepribadian teman-teman saya dan
    mencoba mengerti apa yang menyebabkan mereka mempunyai kepribadian
    yang demikian.
-   **B.** Saya kadang-kadang suka melakukan hal-hal hanya untuk melihat
    bagaimana pengaruhnya terhadap orang lain.

### 93

-   **A.** Saya ingin agar teman-teman saya meributkan tentang diri
    saya, apabila mendapatkan cedera atau sakit.
-   **B.** Saya suka berbicara tentang hal-hal yang telah saya capai.

### 94

-   **A.** Saya suka mengatakan pada orang-orang lain bagimana mereka
    harus melakukan pekerjaan mereka.
-   **B.** Saya suka menjadi pusat perhatian, apabila saya ada di dalam
    suatu kelompok.

### 95

-   **A.** Saya merasa canggung ditengah-tengah orang-orang lain yang
    saya anggap sebagai atasan saya.
-   **B.** Saya suka menggunakan kata-kata yang maknanya seringkali
    tidak diketahui oleh orang lain.

### 96

-   **A.** Saya lebih suka mengerjakan sesuatu bersama-sama dengan
    teman-teman saya daripada sendirian.
-   **B.** Saya suka menyatakan pendapat saya tentang berbagai hal.

### 97

-   **A.** Saya suka mempelajari dan menganalisa tingkah laku
    orang-orang lain.
-   **B.** Saya suka melakukan hal-hal yang dianggap orang lain tidak
    sesuai dengan adat kebiasaan.

### 98

-   **A.** Saya ingin teman-teman saya merasa kasihan pada saya apabila
    saya sedang sakit.
-   **B.** Saya suka mengelakkan situasi-situasi yang mengharapkan saya
    melakukan hal-hal dengan cara konvensional (kebiasaan yang umum
    dilakukan orang).

### 99

-   **A.** Sedapat mungkin saya ingin membimbing dan mengarahkan
    tindakan atau perbuatan orang lain.
-   **B.** Saya ingin melakukan hal-hal dengan cara saya sendiri tanpa
    menghiraukan apa yang mungkin dipikirkan orang lain.

### 100

-   **A.** Saya merasa bahwa dalam banyak hal, saya kalah bila
    dibandingkan dengan orang- orang lain.
-   **B.** Saya suka mengelakkan tanggung jawab dan kewajiban-kewajiban.

### 101

-   **A.** Saya ingin berhasil dalam apa yang saya lakukan.
-   **B.** Saya suka membuat teman-teman baru.

### 102

-   **A.** Saya suka menganalisa perasaan-perasaan saya dan sebab-sebab
    mengapa saya melakukan sesuatu.
-   **B.** Saya ingin melakukan sesuatu untuk teman-teman saya.

### 103

-   **A.** Saya ingin agar teman-teman saya membantu saya bila saya
    mengalami kesulitan.
-   **B.** Saya suka melakukan sesuatu untuk teman-teman saya.

### 104

-   **A.** Saya suka memperdebatkan pendirian saya bila diserang oleh
    orang-orang lain.
-   **B.** Saya suka berkirim surat kepada teman-teman saya.

### 105

-   **A.** Saya merasa bersalah, apabila saya telah melakukan sesuatu
    yang saya ketahui keliru.
-   **B.** Saya ingin mempunyai ikatan perasaan yang kuat dengan teman
    teman saya.

### 106

-   **A.** Saya suka dalam melakukan atau menjalani segala sesuatu
    bersama-sama dengan teman- teman.
-   **B.** Saya suka menganalisa perasaan-perasaan saya dan sebab-sebab
    mengapa saya melakukan sesuatu.

### 107

-   **A.** Saya suka menerima pimpinan dari orang-orang yang saya
    kagumi.
-   **B.** Saya ingin memahami bagimana perasaan teman-teman saya dalam
    menghadapi berbagai masalah.

### 108

-   **A.** Saya ingin agar teman-teman saya dengan gembira memberikan
    pertolongan- pertolongan kecil kepada saya.
-   **B.** Saya suka menilai orang berdasarkan sebab-sebab mengapa
    mereka melakukan sesuatu, bukan berdasar apa yang sesungguhnya
    mereka lakukan.

### 109

-   **A.** Bila saya berada dalam suatu kelompok, saya ingin menentukan
    apa yang akan kami kerjakan.
-   **B.** Saya suka meramalkan bagimana teman-teman saya akan bertindak
    dalam berbagai situasi.

### 110

-   **A.** Saya lebih suka mengalah dan menghindarkan perkelahian
    daripada memaksakan kemauan saya.
-   **B.** Saya suka menganalisa perasaan-perasaan orang lain dan
    sebab-sebab mengapa mereka melakukan sesuatu.

### 111

-   **A.** Saya suka membuat teman-teman baru.
-   **B.** Saya ingin agar teman-teman saya membantu saya bila saya
    mengalami kesulitan.

### 112

-   **A.** Saya suka menilai orang berdasarkan sebab-sebab mengapa
    mereka melakukan sesuatu, bukan berdasar apa yang sesungguhnya
    mereka lakukan.
-   **B.** Saya ingin teman-teman saya banyak menujukkan rasa sayang
    mereka terhadap saya.

### 113

-   **A.** Saya ingin agar hidup saya teratur sedemikian rupa, sehingga
    berjalan lancar dan tanpa banyak perubahan-perubahan dalam rencana
    saya.
-   **B.** Saya ingin teman-teman saya merasa kasihan pada saya apabila
    saya sedang sakit.

### 114

-   **A.** Saya senang untuk diminta menyelesaikan
    pertentangan-pertentangan atau perselisihan-perselisihan.
-   **B.** Saya ingin agar teman-teman saya dengan gembira memberikan
    pertolongan- pertolongan kecil kepada saya.

### 115

-   **A.** Saya merasa bahwa saya harus mengakui hal-hal yang telah saya
    lakukan dan saya anggap salah.
-   **B.** Saya ingin agar teman-teman saya bersimpati terhadap saya dan
    menghibur saya bila saya bersusah hati.

### 116

-   **A.** Saya lebih suka mengerjakan sesuatu bersama-sama dengan
    teman-teman saya daripada sendirian.
-   **B.** Saya suka memperdebatkan pendirian saya bila diserang oleh
    orang-orang lain.

### 117

-   **A.** Saya suka merenungkan kepribadian teman-teman saya dan
    mencoba mengerti apa yang menyebabkan mereka mempunyai kepribadian
    yang demikian.
-   **B.** Saya ingin dapat membujuk dan mempengaruhi orang lain untuk
    melakukan apa yang saya kehendaki.

### 118

-   **A.** Saya ingin agar teman-teman saya bersimpati terhadap saya dan
    menghibur saya bila saya bersusah hati.
-   **B.** Bila saya berada dalam suatu kelompok, saya ingin menentukan
    apa yang akan kami kerjakan.

### 119

-   **A.** Saya suka mengajukan pertanyaan-pertanyaan yang menurut saya
    tidak seorangpun akan dapat menjawabnya.
-   **B.** Saya suka menyatakan kepada orang lain bagaimana mereka harus
    melakukan pekerjaan mereka.

### 120

-   **A.** Saya merasa canggung ditengah-tengah orang-orang lain yang
    saya anggap sebagai atasan saya.
-   **B.** Sedapat mungkin saya ingin membimbing dan mengarahkan
    tindakan atau perbuatan orang lain.

### 121

-   **A.** Saya suka bergaul dalam kelompok yang para anggotanya akrab
    dan bersahabat satu sama lainnya.
-   **B.** Saya merasa bersalah, apabila saya telah melakukan sesuatu
    yang saya ketahui keliru.

### 122

-   **A.** Saya suka menganalisa perasaan-perasaan orang lain dan
    sebab-sebab mengapa mereka melakukan sesuatu.
-   **B.** Saya merasa sedih akan ketidakmampuan saya untuk menghadapi
    berbagai macam keadaan.

### 123

-   **A.** Saya ingin teman-teman saya merasa kasihan pada saya apabila
    saya sedang sakit.
-   **B.** Saya lebih suka mengalah dan menghindarkan perkelahian
    daripada memaksakan kemauan saya.

### 124

-   **A.** Saya ingin dapat membujuk dan mempengaruhi orang lain untuk
    melakukan apa yang saya kehendaki.
-   **B.** Saya merasa sedih akan ketidakmampuan saya untuk menghadapi
    berbagai macam keadaan.

### 125

-   **A.** Saya suka mengecam orang-orang yang kedudukannya memegang
    kekuasaan.
-   **B.** Saya merasa canggung ditengah-tengah orang-orang lain yang
    saya anggap sebagai atasan saya.

### 126

-   **A.** Saya suka bergaul dalam kelompok yang para anggotanya akrab
    dan bersahabat satu sama lainnya.
-   **B.** Saya suka menolong teman-teman saya, apabila mereka dalam
    kesulitan.

### 127

-   **A.** Saya suka menganalisa perasaan-perasaan saya dan sebab-sebab
    mengapa saya melakukan sesuatu.
-   **B.** Saya suka menunjukkan simpati saya kepada teman-teman saya
    bila mereka mendapat cedera atau sakit.

### 128

-   **A.** Saya ingin agar teman-teman saya membantu saya bila saya
    mengalami kesulitan.
-   **B.** Saya suka memperlakukan orang lain dengan ramah dan simpatik.

### 129

-   **A.** Saya ingin menjadi salah seorang pemimpin dalam
    organisasi-organisasi kelompok yang saya masuki.
-   **B.** Saya suka menunjukkan simpati saya kepada teman-teman saya
    bila mereka mendapat cedera atau sakit.

### 130

-   **A.** Saya merasa bahwa pilu hati dan kesusahan yang telah saya
    alami, lebih banyak membawa kebaikan daripada kerugian bagi saya.
-   **B.** Saya suka berlaku ramah tehadap teman-teman saya.

### 131

-   **A.** Saya lebih suka mengerjakan sesuatu bersama-sama dengan
    teman-teman saya daripada sendirian.
-   **B.** Saya suka bereksperimen dalam mencoba hal-hal yang baru.

### 132

-   **A.** Saya suka merenungkan kepribadian teman-teman saya dan
    mencoba mengerti apa yang menyebabkan mereka mempunyai kepribadian
    yang demikian.
-   **B.** Saya suka mencoba pekerjaan yang baru dan berbeda-beda,
    daripada melakukan pekerjaan yang sama dan terus menerus.

### 133

-   **A.** Saya ingin agar teman-teman saya menunjukkan simpati dan
    pengertian bila saya mengalami kesukaran-kesukaran.
-   **B.** Saya suka bertemu dengan orang-orang baru.

### 134

-   **A.** Saya suka memperdebatkan pendirian saya bila diserang oleh
    orang-orang lain.
-   **B.** Saya ingin mengalami pembaharuan dan perubahan dalam
    kehidupan saya sehari hari.

### 135

-   **A.** Saya lebih suka mengalah dan menghindarkan perkelahian
    daripada memaksakan kemauan saya.
-   **B.** Saya suka berkeliling di pedalaman dan tinggal di berbagai
    tempat.

### 136

-   **A.** Saya suka melakukan sesuatu untuk teman-teman saya.
-   **B.** Bila saya harus melakukan suatu tugas, saya ingin
    mengerjakannya sampai selesai.

### 137

-   **A.** Saya suka menganalisa perasaan-perasaan orang lain dan
    sebab-sebab mengapa mereka melakukan sesuatu.
-   **B.** Saya ingin menghindarkan gangguan bila saya sedang bekerja.

### 138

-   **A.** Saya suka memberi pertolongan-pertolongan kecil kepada
    teman-teman saya.
-   **B.** Saya suka bekerja sampai jauh malam untuk menyelesaikan suatu
    pekerjaan.

### 139

-   **A.** Saya ingin dianggap sebagai pemimpin oleh orang-orang lain.
-   **B.** Saya ingin bekerja berjam-jam tanpa diganggu.

### 140

-   **A.** Apabila saya melakukan sesuatu hal yang salah, saya merasa
    bahwa untuk itu saya harus dihukum.
-   **B.** Saya suka bertahan menghadapi suatu pekerjaan atau masalah,
    sekalipun tampaknya seolah-olah saya tak akan berhasil.

### 141

-   **A.** Saya ingin loyal terhadap teman-teman saya.
-   **B.** Saya suka bepergian dengan lawan jenis saya yang menarik
    (bagi laki-laki dengan wanita;bagi wanita dengan laki-laki).

### 142

-   **A.** Saya suka meramalkan bagaimana teman-teman saya akan
    bertindak dalam berbagai situasi.
-   **B.** Saya suka ikut serta dalam diskusi-diskusi tentang seks dan
    aktiﬁ tas seksuil.

### 143

-   **A.** Saya ingin teman teman saya menunjukkan rasa sayang mereka
    terhadap saya.
-   **B.** Saya suka nafsu saya terangsang.

### 144

-   **A.** Bila saya berada dalam suatu kelompok, saya ingin menentukan
    apa yang akan kami kerjakan.
-   **B.** Saya suka ikut dalam aktivitas-aktivitas sosial bersama-sama
    dengan orang-orang dari lawan jenis saya.

### 145

-   **A.** Saya merasa sedih akan ketidakmampuan saya untuk menghadapi
    berbagai macam keadaan.
-   **B.** Saya suka membaca buku-buku dan sandiwara, terutama yang
    berkisar sekitar masalah seks.

### 146

-   **A.** Saya suka berkirim surat kepada teman-teman saya.
-   **B.** Saya suka membaca berita-berita surat kabar tentang
    pembunuhan-pembunuhan dan lain-lain perbuatan kekerasan.

### 147

-   **A.** Saya suka meramalkan bagimana teman-teman saya akan bertindak
    dalam berbagai situasi.
-   **B.** Saya suka menyerang pendirian-pendirian yang bertentangan
    dengan pendirian saya.

### 148

-   **A.** Saya ingin agar teman-teman saya meributkan tentang diri
    saya, apabila mendapatkan cedera atau sakit.
-   **B.** Saya rasanya ingin menyalahkan orang lain bila keadaannya
    kurang menguntungkan saya.

### 149

-   **A.** Saya suka menyatakan kepada orang lain bagaimana mereka harus
    melakukan pekerjaan mereka.
-   **B.** Rasa rasanya ingin membalas dendam bila seseorang menghina
    saya.

### 150

-   **A.** Saya merasa bahwa dalam banyak hal, saya kalah bila
    dibandingkan dengan orang- orang lain.
-   **B.** Saya rasanya ingin menghardik orang lain bila saya berbeda
    pendapat dengan mereka.

### 151

-   **A.** Saya suka menolong teman-teman saya, apabila mereka dalam
    kesulitan.
-   **B.** Saya suka melakukan pekerjaan apa saja sebaik mungkin.

### 152

-   **A.** Saya suka bepergian melihat-lihat daerah pedalaman.
-   **B.** Saya suka menyelesaikan tugas-tugas yang dianggap orang lain
    sebagai tugas yang membutuhkan keterampilan dan usaha.

### 153

-   **A.** Saya suka bekerja keras pada tiap pekerjaan yang saya hadapi.
-   **B.** Saya ingin menyelesaikan sesuatu yang sangat penting artinya.

### 154

-   **A.** Saya suka bepergian dengan lawan jenis saya yang menarik
    (bagi laki-laki dengan wanita;bagi wanita dengan laki-laki).
-   **B.** Saya ingin berhasil dalam apa yang saya lakukan.

### 155

-   **A.** Sayas suka membaca berita-berita surat kabar tentang
    pembunuhan-pembunuhan dan lain-lain perbuatan kekerasan.
-   **B.** Saya ingin menulis roman atau sandiwara yang hebat.

### 156

-   **A.** Saya suka memberi pertolongan-pertolongan kecil kepada
    teman-teman saya.
-   **B.** Dalam merencanakan sesuatu, saya ingin mendapat saran-saran
    dari orang-orang yang pendapatnya saya hormati.

### 157

-   **A.** Saya ingin mengalami pembaharuan dan perubahan dalam
    kehidupan saya sehari- hari.
-   **B.** Saya suka menyatakan kepada atasan saya bahwa mereka telah
    melakukan sesuatu pekerjaan yang baik, apabila menurut pendapat saya
    memang demikian adanya.

### 158

-   **A.** Saya suka bekerja sampai jauh malam untuk menyelesaikan suatu
    pekerjaan.
-   **B.** Saya suka memuji orang yang saya kagumi.

### 159

-   **A.** Saya suka nafsu saya terangsang.
-   **B.** Saya suka menerima pimpinan dari orang-orang yang saya
    kagumi.

### 160

-   **A.** Rasa rasanya ingin membalas dendam bila seseorang menghina
    saya.
-   **B.** Apabila saya berada dalam kelompok saya suka menerima
    pimpinan orang lain dalam memutuskan apa yang akan dilakukan oleh
    kelompok tersebut.

### 161

-   **A.** Saya suka bermurah hati terhadap teman-teman saya.
-   **B.** Saya suka membuat rencana sebelum memulai pekerjaan yang
    sulit.

### 162

-   **A.** Saya suka bertemu dengan orang-orang baru.
-   **B.** Saya menghendaki bahwa setiap pekerjaan tulis saya teliti,
    rapi dan tersusun dengan baik.

### 163

-   **A.** Saya suka menyelesaikan setiap pekerjaan atau tugas yang
    telah saya mulai.
-   **B.** Saya ingin barang-barang saya tersusun rapi dan teratur di
    atas meja atau di dalam ruang kerja saya.

### 164

-   **A.** Saya ingin dianggap punya daya tarik ﬁ sik oleh orang-orang
    dari lawan jenis saya.
-   **B.** Saya suka merencanakan dan mengatur detail-detail dari setiap
    pekerjaan yang harus saya lakukan.

### 165

-   **A.** Saya suka mengatakan kepada orang-orang lain bagaimana
    pendapat saya mengenai mereka.
-   **B.** Saya suka makan saya teratur dan ada waktu-waktu tertentu
    untuk makan.

### 166

-   **A.** Saya suka berlaku ramah tehadap teman-teman saya.
-   **B.** Saya suka mengatakan hal yang dianggap lucu dan cerdas oleh
    orang lain.

### 167

-   **A.** Saya suka mencoba pekerjaan yang baru dan berbeda-beda,
    daripada melakukan pekerjaan yang sama dan terus menerus.
-   **B.** Saya kadang-kadang suka melakukan hal-hal hanya untuk melihat
    bagaimana pengaruhnya terhadap orang lain.

### 168

-   **A.** Saya suka bertahan menghadapi suatu pekerjaan atau masalah,
    sekalipun tampaknya seolah-olah saya tak akan berhasil.
-   **B.** Saya ingin orang-orang memperhatikan dan memberikan komentar
    mengenai penampilan saya di depan umum.

### 169

-   **A.** Saya suka membaca buku-buku dan sandiwara, terutama yang
    berkisar sekitar masalah seks.
-   **B.** Saya suka menjadi pusat perhatian, apabila saya ada di dalam
    suatu kelompok.

### 170

-   **A.** Saya rasanya ingin menyalahkan orang lain bila keadaannya
    kurang menguntungkan saya.
-   **B.** Saya suka mengajukan pertanyaan-pertanyaan yang menurut saya
    tidak seorangpun akan dapat menjawabnya.

### 171

-   **A.** Saya suka menunjukkan simpati saya kepada teman-teman saya
    bila mereka mendapat cedera atau sakit.
-   **B.** Saya suka mengatakan pendapat saya tentang berbagai hal.

### 172

-   **A.** Saya suka makan di restoran-restoran yang baru atau asing.
-   **B.** Saya suka melakukan hal-hal yang dianggap orang lain tidak
    sesuai dengan adat kebiasaan.

### 173

-   **A.** Saya ingin menyelesaikan pekerjaan satu persatu sebelum
    memulai yang lain.
-   **B.** Saya ingin merasa bebas untuk melakukan apa yang saya
    kehendaki.

### 174

-   **A.** Saya suka ikut serta dalam diskusi-diskusi tentang seks dan
    aktiﬁ tas seksuil.
-   **B.** Saya ingin melakukan hal-hal dengan cara saya sendiri tanpa
    menghiraukan apa yang mungkin dipikirkan orang lain.

### 175

-   **A.** Saya menjadi sedemikian marahnya, sehingga rasanya ingin
    melemparkan dan merusak barang-barang.
-   **B.** Saya suka mengelakkan tanggung jawab dan kewajiban-kewajiban.

### 176

-   **A.** Saya suka menolong teman-teman saya, apabila mereka dalam
    kesulitan.
-   **B.** Saya ingin loyal terhadap teman-teman saya.

### 177

-   **A.** Saya suka mengerjakan hal-hal yang baru dan berbeda-beda.
-   **B.** Saya suka membuat teman teman baru.

### 178

-   **A.** Bila saya harus melakukan suatu tugas, saya ingin
    mengerjakannya sampai selesai.
-   **B.** Saya suka bergaul dalam kelompok yang para anggotanya akrab
    dan bersahabat satu sama lainnya.

### 179

-   **A.** Saya suka bepergian dengan lawan jenis saya yang menarik
    (bagi laki-laki dengan wanita;bagi wanita dengan laki-laki).
-   **B.** Saya ingin membuat teman sebanyak mungkin.

### 180

-   **A.** Saya suka menyerang pendirian-pendirian yang bertentangan
    dengan pendirian saya.
-   **B.** Saya suka berkirim surat pada teman-teman saya.

### 181

-   **A.** Saya suka bermurah hati terhadap teman teman saya.
-   **B.** Saya suka mengamat-amati bagaimana perasaan orang lain dalam
    satu keadaan tertentu.

### 182

-   **A.** Saya suka makan di restoran-restoran yang baru atau asing.
-   **B.** Saya suka untuk menempatkan diri saya ditempat orang lain,
    dan membayangkan bagaimana perasaan saya apabila saya dalam keadaan
    atau situasi yang sama.

### 183

-   **A.** Saya suka bekerja sampai jauh malam untuk menyelesaikan suatu
    pekerjaan.
-   **B.** Saya ingin memahami bagaimana perasaan teman-teman saya dalam
    menghadapi berbagai masalah.

### 184

-   **A.** Saya suka nafsu saya terangsang.
-   **B.** Saya suka mempelajari dan menganalisa tingkah laku
    orang-orang lain.

### 185

-   **A.** Saya rasanya ingin memperolok-olok orang-orang yang melakukan
    hal-hal yang saya anggap bodoh.
-   **B.** Saya suka meramalkan bagimana teman-teman saya akan bertindak
    dalam berbagai situasi.

### 186

-   **A.** Saya suka memaafkan teman-teman saya yang menyakiti hati
    saya.
-   **B.** Saya ingin teman-teman saya memberi dorongan-dorongan kepada
    saya bila saya menghadapi kegagalan.

### 187

-   **A.** Saya suka bereksperimen dalam mencoba hal-hal yang baru.
-   **B.** Saya ingin agar teman-teman saya menunjukkan simpati dan
    pengertian bila saya mengalami kesukaran-kesukaran.

### 188

-   **A.** Saya suka mengerjakan teka-teki atau memecahkan
    persoalan-persoalan sampai selesai.
-   **B.** Saya ingin diperlakukan dengan ramah oleh teman-teman saya.

### 189

-   **A.** Saya ingin dianggap punya daya tarik ﬁ sik oleh orang-orang
    dari lawan jenis saya.
-   **B.** Saya ingin teman-teman saya banyak menujukkan rasa sayang
    mereka terhadap saya.

### 190

-   **A.** Saya rasanya ingin mengecam seseorang di muka umum bila orang
    itu patut menerimanya.
-   **B.** Saya ingin agar teman-teman saya meributkan tentang diri
    saya, apabila mendapatkan cedera atau sakit.

### 191

-   **A.** Saya suka berlaku ramah tehadap teman-teman saya.
-   **B.** Saya ingin dianggap sebagai pemimpin oleh orang-orang lain.

### 192

-   **A.** Saya lebih suka mencoba pekerjaan-pekerjaan yang baru dan
    lain daripada terus menerus melakukan pekerjaan yang sama.
-   **B.** Apabila saya bekerja dalam suatu panitia, saya ingin ditunjuk
    atau dipilih sebagai ketuanya.

### 193

-   **A.** Saya suka menyelesaikan setiap pekerjaan atau tugas yang
    telah saya mulai.
-   **B.** Saya ingin dapat membujuk dan mempengaruhi orang lain untuk
    melakukan apa yang saya kehendaki.

### 194

-   **A.** Saya suka ikut serta dalam diskusi-diskusi tentang seks dan
    aktiﬁ tas seksuil.
-   **B.** Saya senang untuk diminta menyelesaikan
    pertentangan-pertentangan atau perselisihan-perselisihan.

### 195

-   **A.** Saya menjadi sedemikian marahnya, sehingga rasanya ingin
    melemparkan dan merusak barang-barang.
-   **B.** Saya suka menyatakan kepada orang lain bagaimana mereka harus
    melakukan pekerjaan mereka.

### 196

-   **A.** Saya suka berlaku sangat ramah terhadap teman teman saya.
-   **B.** Bila keadaan kurang menguntungkan bagi saya, maka saya merasa
    bahwa saya harus lebih disalahkan daripada orang lain.

### 197

-   **A.** Saya suka berkeliling di pedalaman dan tinggal di berbagai
    tempat.
-   **B.** Apabila saya melakukan sesuatu hal yang salah, saya merasa
    bahwa untuk itu saya harus dihukum.

### 198

-   **A.** Saya suka bertahan menghadapi suatu pekerjaan atau masalah,
    sekalipun tampaknya seolah-olah saya tak akan berhasil.
-   **B.** Saya merasa bahwa pilu hati dan kesusahan yang telah saya
    alami, lebih banyak membawa kebaikan daripada kerugian bagi saya.

### 199

-   **A.** Saya suka membaca buku-buku dan sandiwara, terutama yang
    berkisar sekitar masalah seks.
-   **B.** Saya merasa bahwa saya harus mengakui hal-hal yang telah saya
    lakukan dan saya anggap salah.

### 200

-   **A.** Saya rasanya ingin menyalahkan orang lain bila keadaannya
    kurang menguntungkan saya.
-   **B.** Saya merasa bahwa dalam banyak hal, saya kalah bila
    dibandingkan dengan orang- orang lain.

### 201

-   **A.** Saya suka melakukan pekerjaan apa saja terbaik mungkin.
-   **B.** Saya suka menolong orang-orang lain, yang tidak begitu
    beruntung apabila dibandingkan dengan keadaan saya.

### 202

-   **A.** Saya suka mengerjakan hal-hal yang baru dan berbeda-beda.
-   **B.** Saya suka memperlakukan orang lain dengan ramah dan simpatik.

### 203

-   **A.** Bila saya harus melakukan suatu tugas, saya ingin
    mengerjakannya sampai selesai.
-   **B.** Saya suka menolong orang-orang lain, yang tidak begitu
    beruntung apabila dibandingkan dengan keadaan saya.

### 204

-   **A.** Saya suka ikut dalam aktivitas-aktivitas sosial bersama-sama
    dengan orang-orang dari lawan jenis saya.
-   **B.** Saya suka memaafkan teman-teman saya yang menyakiti hati
    saya.

### 205

-   **A.** Saya suka menyerang pendirian-pendirian yang bertentangan
    dengan pendirian saya.
-   **B.** Saya ingin teman-teman saya mempercayai saya dan menceritakan
    kesulitan-kesulitan mereka kepada saya.

### 206

-   **A.** Saya suka memperlakukan orang lain dengan ramah dan simpatik.
-   **B.** Saya suka bepergian melihat-lihat daerah pedalaman.

### 207

-   **A.** Saya suka mengikuti adat-istiadat dan menghindarkan melakukan
    hal-hal yang mungkin dianggap tidak wajar oleh orang-orang yang saya
    hormati.
-   **B.** Saya suka mengikuti mode baru.

### 208

-   **A.** Saya suka bekerja keras pada tiap pekerjaan yang saya hadapi.
-   **B.** Saya ingin mengalami pembaharuan dan perubahan dalam
    kehidupan saya sehari- hari.

### 209

-   **A.** Saya mempunyai keinginan untuk mencium orang yang menarik
    dari lawan jenis saya.
-   **B.** Saya suka bereksperimen dalam mencoba hal-hal yang baru.

### 210

-   **A.** Saya rasanya ingin menghardik orang lain bila saya berbeda
    pendapat dengan mereka.
-   **B.** Saya suka mengikuti mode-mode baru.

### 211

-   **A.** Saya suka menolong orang-orang lain, yang tidak begitu
    beruntung apabila dibandingkan dengan keadaan saya.
-   **B.** Saya suka menyelesaikan setiap pekerjaan atau tugas yang
    telah saya mulai.

### 212

-   **A.** Saya suka berkeliling di pedalaman dan tinggal di berbagai
    tempat.
-   **B.** Saya ingin bekerja berjam-jam tanpa diganggu.

### 213

-   **A.** Jika saya akan bepergian, saya senang apabila segala
    sesuatunya telah direncanakan sebelumnya.
-   **B.** Saya suka mengerjakan teka-teki dan memcahkan
    persoalan-persoalan sampai selesai.

### 214

-   **A.** Saya mudah jatuh cinta pada seseorang dari lawan jenis saya.
-   **B.** Saya ingin menyelesaikan pekerjaan satu persatu sebelum
    memulai yang lain.

### 215

-   **A.** Saya suka mengatakan kepada orang-orang lain bagimana
    pendapat saya mengenai mereka.
-   **B.** Saya ingin menghindarkan diganggu bila saya sedang bekerja.

### 216

-   **A.** Saya suka memberi pertolongan-pertolongan kecil kepada
    teman-teman saya.
-   **B.** Saya suka ikut dalam aktivitas-aktivitas sosial bersama-sama
    dengan orang-orang dari lawan jenis saya.

### 217

-   **A.** Saya suka bertemu dengan orang-orang baru.
-   **B.** Saya mempunyai keinginan untuk mencium orang yang menarik
    dari lawan jenis saya.

### 218

-   **A.** Saya ingin mengerjakan teka-teki atau memecahkan
    persoalan-persoalan sampai selesai.
-   **B.** Saya mudah jatuh cinta pada seseorang dari lawan jenis saya.

### 219

-   **A.** Saya suka berbicara tentang hal-hal yang telah saya capai.
-   **B.** Saya suka mendengarkan atau menceritakan lelucon-lelucon yang
    terutama berkisar soal seks.

### 220

-   **A.** Saya rasanya ingin memperolok orang-orang yang melakukan
    hal-hal yang saya anggap bodoh.
-   **B.** Saya suka mendengarkan atau menceritakan lelucon-lelucon yang
    terutama berkisar soal seks.

### 221

-   **A.** Saya ingin teman-teman saya mempercayai saya dan menceritakan
    kesulitan-kesulitan mereka kepada saya.
-   **B.** Sayas suka membaca berita-berita surat kabar tentang
    pembunuhan-pembunuhan dan lain-lain perbuatan kekerasan.

### 222

-   **A.** Saya suka mengikuti mode baru.
-   **B.** Saya rasanya ingin mengecam seseorang di muka umum bila orang
    itu patut menerimanya.

### 223

-   **A.** Saya ingin menghindarkan diganggu bila saya sedang bekerja.
-   **B.** Saya rasanya ingin menghardik orang lain bila saya berbeda
    pendapat dengan mereka.

### 224

-   **A.** Saya suka mendengarkan atau menceritakan lelucon-lelucon yang
    terutama berkisar soal seks.
-   **B.** Rasa rasanya ingin membalas dendam bila seseorang menghina
    saya.

### 225

-   **A.** Saya suka mengelakkan tanggung jawab dan kewajiban-kewajiban.
-   **B.** Saya rasanya ingin memperolok-olok orang-orang yang melakukan
    hal-hal yang saya anggap bodoh.

## 14. Catatan Implementasi Penting

1.  **Jangan menggunakan jawaban A/B sebagai jawaban benar/salah.** Ini
    adalah forced-choice personality inventory.
2.  **Scoring key adalah konfigurasi sensitif.** Pisahkan dari bank soal
    dan jangan dikirim ke client peserta.
3.  **Norma harus versioned.** Hasil lama harus tetap memakai norma yang
    digunakan saat pemeriksaan.
4.  **Interpretasi harus mengikuti aturan validitas dan kewenangan
    assessor.** Sumber menyatakan hasil dengan konsistensi di bawah 10
    tidak perlu diinterpretasi. fileciteturn2file5L1-L15
5.  **Jangan menganggap contoh laporan pada PDF sebagai norma
    universal.** Contoh menunjukkan profil seorang subjek dan kategori
    persentil; aplikasi produksi perlu menggunakan norma resmi yang
    ditetapkan untuk populasi sasaran. fileciteturn2file3L1-L20

## 15. Status Kesiapan

  -----------------------------------------------------------------------
  Komponen                            Status
  ----------------------------------- -----------------------------------
  PRD modul                           Siap dikembangkan

  UI flow                             Siap

  Bank soal 1--225                    Siap

  Model database                      Siap

  API contract                        Siap

  Validasi 225 jawaban                Siap

  Konsistensi 15 pasangan             Siap

  Scoring engine                      Siap secara arsitektur, **menunggu
                                      scoring key resmi**

  Norma persentil                     Struktur siap, **menunggu norma
                                      resmi/populasi**

  Interpretasi otomatis               Struktur siap, perlu aturan
                                      interpretasi yang disahkan
  -----------------------------------------------------------------------
