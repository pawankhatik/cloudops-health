type StatCardProps = {
  label: string;
  value: string | number;
  description?: string;
  icon?: React.ReactNode;
  accent?: "blue" | "green" | "amber" | "red" | "slate";
};

const accentStyles = {
  blue: "bg-blue-50 text-blue-600",
  green: "bg-emerald-50 text-emerald-600",
  amber: "bg-amber-50 text-amber-600",
  red: "bg-red-50 text-red-600",
  slate: "bg-slate-100 text-slate-600",
};

export function StatCard({
  label,
  value,
  description,
  icon,
  accent = "blue",
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {label}
          </p>

          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </p>

          {description ? (
            <p className="mt-1 text-xs text-slate-500">
              {description}
            </p>
          ) : null}
        </div>

        {icon ? (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${accentStyles[accent]}`}
          >
            {icon}
          </div>
        ) : null}
      </div>
    </div>
  );
}
