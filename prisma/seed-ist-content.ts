import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const assessment = await prisma.assessment.findUnique({ where: { code: "IST_AMTHAUER" } });
  if (!assessment) throw new Error("IST assessment not found");
  const version = await prisma.assessmentVersion.findFirst({ where: { assessmentId: assessment.id, version: "1.0.0" } });
  if (!version) throw new Error("IST version not found");
  const sections = await prisma.assessmentSection.findMany({ where: { versionId: version.id }, orderBy: { sequence: "asc" } });
  const secMap = new Map(sections.map((s) => [s.name.split(" — ")[0], s]));

  const updates: Array<{ group: string; seq: number; prompt: string; options?: string[]; responseType: string }> = [];

  // SE 01-20
  const se = [
    ["Pengaruh seseorang terhadap orang lain seharusnya bergantung pada …..", ["kekuasaan","bujukan","kekayaan","keberanian","kewibawaan"]],
    ["Lawannya “hemat” ialah ….", ["murah","kikir","boros","bernilai","kaya"]],
    ["………. tidak termasuk cuaca.", ["angin puyuh","halilintar","salju","gempa bumi","kabut"]],
    ["Lawannya “setia” ialah ….", ["cinta","benci","persahabatan","khianat","permusuhan"]],
    ["Seekor kuda selalu mempunyai ….", ["kandang","ladam","pelana","kuku","surai"]],
    ["Seorang paman ……… lebih tua dari kemenakannya.", ["jarang","biasanya","selalu","tidak pernah","kadang-kadang"]],
    ["Pada jumlah yang sama, nilai kalori yang tertinggi terdapat pada ….", ["ikan","daging","lemak","tahu","sayuran"]],
    ["Pada suatu pertandingan selalu terdapat ….", ["lawan","wasit","penonton","sorak","kemenangan"]],
    ["Suatu pernyataan yang belum dipastikan dikatakan sebagai pernyataan yang ….", ["paradoks","tergesa-gesa","mempunyai arti rangkap","menyesatkan","hipotesis"]],
    ["Pada sepatu selalu terdapat ….", ["kulit","sol","tali sepatu","gesper","lidah"]],
    ["Suatu … tidak menyangkut persoalan pencegahan kecelakaan.", ["lampu lalu lintas","kacamata pelindung","kotak PPPK","tanda peringatan","palang kereta api"]],
    ["Mata uang logam Rp 50,- tahun 1991, garis tengahnya ialah … mm.", ["17","29","25","20","15"]],
    ["Seseorang yang bersikap menyangsikan setiap kemajuan ialah seorang yang ….", ["demokratis","radikal","liberal","konservatif","anarkis"]],
    ["Lawannya “tidak pernah” ialah ….", ["sering","kadang-kadang","jarang","kerap kali","selalu"]],
    ["Jarak antara Jakarta – Surabaya kira-kira … km.", ["650","1000","800","600","950"]],
    ["Untuk dapat membuat nada yang rendah dan mendalam, kita memerlukan banyak ….", ["kekuatan","peranan","ayunan","berat","suara"]],
    ["Ayah ……… lebih berpengalaman daripada anaknya.", ["selalu","biasanya","jauh","jarang","pada dasarnya"]],
    ["Di antara kota-kota berikut ini, maka kota ….. letaknya paling selatan.", ["Jakarta","Bandung","Cirebon","Semarang","Surabaya"]],
    ["Jika kita mengetahui jumlah persentase nomor-nomor lotere yang tidak menang, maka kita dapat menghitung ….", ["jumlah nomor yang menang","pajak lotere","kemungkinan menang","jumlah pengikut","tinggi keuntungan"]],
    ["Seorang anak yang berumur 10 tahun tingginya rata-rata … cm.", ["150","130","110","105","115"]],
  ];
  se.forEach((s, i) => updates.push({ group: "SE", seq: i + 1, prompt: s[0] as string, options: s[1] as string[], responseType: "SINGLE_CHOICE" }));

  // WA 21-40 - odd one out: prompt is list, but we store as prompt + options
  const wa = [
    ["lingkungan","panah","elips","busur","lengkungan"],
    ["mengetuk","memaki","menjahit","menggergaji","memukul"],
    ["lebar","keliling","luas","isi","panjang"],
    ["mengikat","menyatukan","melepaskan","mengaitkan","melekatkan"],
    ["arah","timur","perjalanan","tujuan","selatan"],
    ["jarak","perpisahan","tugas","batas","perceraian"],
    ["saringan","kelambu","payung","tapisan","jala"],
    ["putih","pucat","buram","kasar","berkilauan"],
    ["otobis","pesawat terbang","sepeda motor","sepeda","kapal api"],
    ["biola","seruling","klarinet","terompet","saxophon"],
    ["bergelombang","kasar","berduri","licin","lurus"],
    ["jam","kompas","penunjuk jalan","bintang pari","arah"],
    ["kebijaksanaan","pendidikan","perencanaan","penempatan","pengerahan"],
    ["bermotor","berjalan","berlayar","bersepeda","berkuda"],
    ["gambar","lukisan","potret","patung","ukiran"],
    ["panjang","lonjong","runcing","bulat","bersudut"],
    ["kunci","palang pintu","gerendel","gunting","obeng"],
    ["jembatan","batas","perkawinan","pagar","masyarakat"],
    ["mengetam","menasehati","mengasah","melicinkan","menggosok"],
    ["batu","baja","bulu","karet","kayu"],
  ];
  wa.forEach((opts, i) => updates.push({ group: "WA", seq: i + 1, prompt: `Dari lima kata, empat memiliki kesamaan. Cari yang tidak sama.`, options: opts as string[], responseType: "SINGLE_CHOICE" }));

  // AN 41-60
  const an = [
    ["Menemukan : menghilangkan = Mengingat : ?", ["menghapal","mengenai","melupakan","berpikir","memimpikan"]],
    ["Bunga : jambangan = Burung : ?", ["sarang","langit","pagar","pohon","sangkar"]],
    ["Kereta api : rel = Otobis : ?", ["roda","poros","ban","jalan raya","kecepatan"]],
    ["Perak : emas = Cincin : ?", ["arloji","berlian","permata","gelang","platina"]],
    ["Lingkaran : bola = Bujur sangkar : ?", ["bentuk","gambar","segi empat","kubus","piramida"]],
    ["Saran : kepustakaan = Merundingkan : ?", ["menawarkan","menentukan","menilai","menimbang","merenungkan"]],
    ["Lidah : asam = Hidung : ?", ["mencium","bernapas","mengecap","tengik","asin"]],
    ["Darah : pembuluh = Air : ?", ["pintu air","sungai","talang","hujan","ember"]],
    ["Saraf : penyalur = Pupil : ?", ["penyinaran","mata","melihat","cahaya","pelindung"]],
    ["Pengantar surat : pengantar telegram = Pandai besi : ?", ["palu godam","pedagang besi","api","tukang emas","besi tempa"]],
    ["Buta : warna = Tuli : ?", ["pendengaran","mendengar","nada","kata","telinga"]],
    ["Makanan : bumbu = Ceramah : ?", ["penghinaan","pidato","kelakar","kesan","ayat"]],
    ["Marah : emosi = Duka cita : ?", ["suka cita","sakit hati","suasana hati","sedih","rindu"]],
    ["Mantel : jubah = wool : ?", ["bahan sandang","domba","sutra","jas","tekstil"]],
    ["Ketinggian puncak : tekanan udara = ketinggian nada : ?", ["garpu tala","sopran","nyanyian","panjang senar","suara"]],
    ["Negara : revolusi = Hidup : ?", ["biologi","keturunan","mutasi","seleksi","ilmu hewan"]],
    ["Kekurangan : penemuan = Panas : ?", ["haus","khatulistiwa","es","matahari","dingin"]],
    ["Kayu : diketam = Besi : ?", ["dipalu","digergaji","dituang","dikikir","ditempa"]],
    ["Olahragawan : lembing = Cendekiawan : ?", ["perpustakaan","penelitian","karya","studi","mikroskop"]],
    ["Keledai : kuda pacuan = Pembakaran : ?", ["pemadam api","obor","letupan","korek api","lautan api"]],
  ];
  an.forEach((a, i) => updates.push({ group: "AN", seq: i + 1, prompt: a[0] as string, options: a[1] as string[], responseType: "SINGLE_CHOICE" }));

  // GE 61-76 free text
  const ge = [
    ["mawar","melati"],["mata","telinga"],["gula","intan"],["hujan","salju"],["pengantar surat","telepon"],["kamera","kacamata"],["lambung","usus"],["banyak","sedikit"],["telur","benih"],["bendera","lencana"],["rumput","gajah"],["ember","kantong"],["awal","akhir"],["kikir","boros"],["penawaran","permintaan"],["atas","bawah"]
  ];
  ge.forEach((pair, i) => updates.push({ group: "GE", seq: i + 1, prompt: `${pair[0]} — ${pair[1]} : Cari satu perkataan yang meliputi pengertian kedua kata tersebut.`, responseType: "TEXT" }));

  // RA 77-96 numeric
  const ra = [
    "Jika seorang anak memiliki 50 rupiah dan memberikan 15 rupiah kepada orang lain, berapa rupiahkah yang masih tinggal padanya?",
    "Berapa km-kah yang dapat ditempuh oleh kereta api dalam waktu 7 jam, jika kecepatannya 40 km/jam?",
    "15 peti buah-buahan beratnya 250 kg dan setiap peti kosong beratnya 3 kg, berapakah berat buah-buahan itu?",
    "Seseorang mempunyai persediaan rumput yang cukup untuk 7 ekor kuda selama 78 hari. Berapa harikah persediaan itu cukup untuk 21 ekor kuda?",
    "3 batang coklat harganya Rp 5,-. Berapa batangkah yang dapat kita beli dengan Rp 50,-?",
    "Seseorang dapat berjalan 1,75 m dalam waktu ¼ detik. Berapakah meterkah yang dapat ia tempuh dalam waktu 10 detik?",
    "Jika sebuah batu terletak 15 m di sebelah selatan dari sebatang pohon dan pohon itu berada 30 m di sebelah selatan dari sebuah rumah, berapa meterkah jarak antara batu dan rumah itu?",
    "Jika 4 ½ m bahan sandang harganya Rp 90,- berapakah rupiahkah harganya 2 ½ m?",
    "7 orang dapat menyelesaikan sesuatu pekerjaan dalam 6 hari. Berapa orangkah yang diperlukan untuk menyelesaikan pekerjaan itu dalam setengah hari?",
    "Karena dipanaskan, kawat yang panjangnya 48 cm akan mengembang menjadi 52 cm. Setelah pemanasan, berapakah panjangnya kawat yang berukuran 72 cm?",
    "Suatu pabrik dapat menghasilkan 304 batang pensil dalam waktu 8 jam. Berapa batangkah dihasilkan dalam waktu setengah jam?",
    "Untuk suatu campuran diperlukan 2 bagian perak dan 3 bagian timah. Berapa gramkah perak yang diperlukan untuk mendapatkan campuran itu yang beratnya 15 gram?",
    "Untuk setiap Rp 3,- yang dimiliki Sidin, Hamid memiliki Rp 5,-. Jika mereka bersama mempunyai Rp 120,- berapa rupiahkah yang dimiliki Hamid?",
    "Mesin A menenun 60 m kain, sedangkan mesin B menenun 40 m. Berapa meterkah yang ditenun mesin A, jika mesin B menenun 60 m?",
    "Seseorang membelikan 1/10 dari uangnya untuk perangko dan 4 kali jumlah itu untuk alat tulis. Sisa uangnya masih Rp 60,-. Berapa rupiahkah uang semula?",
    "Di dalam dua peti terdapat 43 piring. Di dalam peti yang satu terdapat 9 piring lebih banyak daripada di dalam peti yang lain. Berapa buah piring terdapat di dalam peti yang lebih kecil?",
    "Suatu lembaran kain yang panjangnya 60 cm harus dibagikan sedemikian rupa sehingga panjangnya satu bagian ialah 2/3 dari bagian yang lain. Berapa panjangnya bagian yang terpendek?",
    "Suatu perusahaan mengekspor ¾ dari hasil produksinya dan menjual 4/5 dari sisa itu dalam negeri. Berapa % kah hasil produksi yang masih tinggal?",
    "Jika suatu botol berisi anggur hanya 7/8 bagian dan harganya ialah Rp 84,- berapakah harga anggur itu jika botol itu hanya terisi ½ penuh?",
    "Di dalam suatu keluarga setiap anak perempuan mempunyai jumlah saudara laki-laki yang sama dengan jumlah saudara perempuan dan setiap anak laki-laki mempunyai dua kali lebih banyak saudara perempuan daripada saudara laki-laki. Berapa anak laki-lakikah yang terdapat di dalam keluarga tersebut?",
  ];
  ra.forEach((p, i) => updates.push({ group: "RA", seq: i + 1, prompt: p, responseType: "NUMERIC" }));

  // ZR 97-116 numeric series
  const zr = [
    "6, 9, 12, 15, 18, 21, 24, ?",
    "15, 16, 18, 19, 21, 22, 24, ?",
    "19, 18, 22, 21, 25, 24, 28, ?",
    "16, 12, 17, 13, 18, 14, 19, ?",
    "2, 4, 8, 10, 20, 22, 44, ?",
    "15, 13, 16, 12, 17, 11, 18, ?",
    "25, 22, 11, 33, 30, 15, 45, ?",
    "49, 51, 54, 27, 9, 11, 14, ?",
    "2, 3, 1, 3, 4, 2, 4, ?",
    "19, 17, 20, 16, 21, 15, 22, ?",
    "94, 92, 46, 44, 22, 20, 10, ?",
    "5, 8, 9, 8, 11, 12, 11, ?",
    "12, 15, 19, 23, 28, 33, 39, ?",
    "7, 5, 10, 7, 21, 17, 68, ?",
    "11, 15, 18, 9, 13, 16, 8, ?",
    "3, 8, 15, 24, 35, 48, 63, ?",
    "4, 5, 7, 4, 8, 13, 7, ?",
    "8, 5, 15, 18, 6, 3, 9, ?",
    "15, 6, 18, 10, 30, 23, 69, ?",
    "5, 35, 28, 4, 11, 77, 70, ?",
  ];
  zr.forEach((p, i) => updates.push({ group: "ZR", seq: i + 1, prompt: `Deret: ${p} Tentukan angka berikutnya.`, responseType: "NUMERIC" }));

  // ME 157-176 - after memory phase
  const mePrompts = Array.from({ length: 20 }, (_, i) => {
    const letters = ["A","B","C","D","E","F","G","H","I","J","K","L","M","N","O","P","R","S","T","U"];
    return `Kata yang mempunyai huruf permulaan – ${letters[i]} – adalah …. (Pilihan: a. bunga b. perkakas c. burung d. kesenian e. binatang)`;
  });
  mePrompts.forEach((p, i) => updates.push({ group: "ME", seq: i + 1, prompt: p, options: ["bunga","perkakas","burung","kesenian","binatang"], responseType: "SINGLE_CHOICE" }));

  // Now update DB
  let updated = 0;
  for (const u of updates) {
    const sec = secMap.get(u.group);
    if (!sec) continue;
    const q = await prisma.question.findFirst({ where: { versionId: version.id, sectionId: sec.id, sequence: u.seq } });
    if (!q) continue;
    const existingRef = q.scoringReference as { status?: string; correctValue?: string | null; rubricMap?: unknown } | null;
    const isVerified = existingRef?.status === "VERIFIED" || (existingRef?.correctValue != null && existingRef?.status !== "REVIEW_REQUIRED");
    const isGE = u.group === "GE";
    const updateData: Record<string, unknown> = {
      prompt: u.prompt,
      responseType: u.responseType as never,
    };
    if (!isVerified) {
      updateData.scoringReference = isGE ? { rubric: "GE-1.0", maxScore: 2, status: "REVIEW_REQUIRED" } : { correctValue: null, status: "REVIEW_REQUIRED" };
    }
    await prisma.question.update({
      where: { id: q.id },
      data: updateData,
    });
    if (u.options && u.options.length > 0) {
      await prisma.questionOption.deleteMany({ where: { questionId: q.id } });
      const opts = u.options.map((text, idx) => ({
        questionId: q.id,
        label: text,
        value: String.fromCharCode(65 + idx),
        sequence: idx + 1,
        isCorrect: false,
        scoreValue: 0,
      }));
      await prisma.questionOption.createMany({ data: opts });
    }
    updated++;
  }

  console.log(`Updated ${updated} IST questions with real prompts from 2.soal IST.md`);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(async () => prisma.$disconnect());
