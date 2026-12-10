import { cn } from "@/lib/utils";

export function StatStrip({ stats, className }: { stats: { value: string; label: string }[]; className?: string }) {
  return (
    <dl className={cn("grid grid-cols-3 divide-x overflow-hidden rounded-2xl border bg-card shadow-xs", className)}>
      {stats.map((s) => (
        <div key={s.label} className="px-4 py-5 text-center sm:px-6">
          <dd className="text-2xl font-semibold tracking-tight text-brand sm:text-3xl">{s.value}</dd>
          <dt className="mt-1 text-xs text-muted-foreground sm:text-sm">{s.label}</dt>
        </div>
      ))}
    </dl>
  );
}
