export function TrustBar() {
  const sectors = [
    "Rekrutmen & Seleksi",
    "Pengembangan Karyawan",
    "Asesmen Klasikal",
    "Promosi & Mutasi",
    "Biro & Profesional",
    "Lembaga Pendidikan",
  ];
  return (
    <section className="border-y border-emerald-100 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <p className="text-center text-sm font-semibold text-slate-700">
          Melayani kebutuhan asesmen berbagai institusi —{" "}
          <span className="text-emerald-700">perusahaan, biro psikologi, lembaga pendidikan, hingga tim HR.</span>
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {sectors.map((s) => (
            <span key={s} className="rounded-full border border-emerald-100 bg-emerald-50/60 px-3.5 py-1.5 text-xs font-medium text-emerald-800">
              {s}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}