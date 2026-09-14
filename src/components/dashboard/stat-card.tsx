import { cn } from "@/lib/utils";

type StatCardProps = {
  icon: React.ComponentType<{ className?: string }>;
  iconClass?: string;
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  accent?: "pine" | "emerald" | "teal" | "slate" | "amber";
};

const accents = {
  pine: "bg-green-50 text-green-600 ring-green-100",
  emerald: "bg-emerald-50 text-emerald-600 ring-emerald-100",
  teal: "bg-teal-50 text-teal-600 ring-teal-100",
  slate: "bg-slate-100 text-slate-600 ring-slate-200",
  amber: "bg-amber-50 text-amber-600 ring-amber-100",
};

export function StatCard({ icon: Icon, iconClass, label, value, hint, accent = "pine" }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card transition hover:shadow-card-hover">
      <div className="flex items-center justify-between">
        <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl ring-1", accents[accent], iconClass)}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <div className="mt-3 text-2xl font-bold tracking-tight text-slate-900">{value}</div>
      <div className="mt-0.5 text-xs font-medium text-slate-500">{label}</div>
      {hint && <div className="mt-1 text-[11px] leading-relaxed text-slate-400">{hint}</div>}
    </div>
  );
}