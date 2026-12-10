"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Download, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

type Tab = { value: string; label: string; count?: number };

/** Barre de filtres synchronisée avec l'URL (partageable, compatible retour arrière). */
export function ListToolbar({
  tabs,
  filters,
  filterLabel,
  exportHref,
  placeholder = "Rechercher…",
}: {
  tabs: Tab[];
  filters?: { value: string; label: string }[];
  filterLabel?: string;
  exportHref?: string;
  placeholder?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, start] = useTransition();
  const [q, setQ] = useState(params.get("q") ?? "");
  const status = params.get("status") ?? "";

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    next.delete("page");
    start(() => router.replace(`${pathname}?${next.toString()}`, { scroll: false }));
  };

  useEffect(() => {
    if (q === (params.get("q") ?? "")) return;
    const id = setTimeout(() => update({ q: q.trim() || null }), 300);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  return (
    <div className="mb-4 grid gap-3">
      <div className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1">
        {tabs.map((tab) => {
          const active = status === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => update({ status: tab.value || null })}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors",
                active ? "border-foreground bg-foreground text-background" : "bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {tab.label}
              {tab.count !== undefined && (
                <span className={cn("rounded-full px-1.5 text-xs tabular-nums", active ? "bg-background/20" : "bg-muted")}>{tab.count}</span>
              )}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={placeholder}
            aria-label="Rechercher"
            className="h-9 w-full rounded-lg border bg-card pr-9 pl-9 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          />
          {pending ? (
            <Spinner className="absolute top-1/2 right-3 -translate-y-1/2" />
          ) : (
            q && (
              <button type="button" onClick={() => setQ("")} className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground" aria-label="Effacer">
                <X className="size-4" />
              </button>
            )
          )}
        </div>
        {filters && (
          <select
            aria-label={filterLabel}
            value={params.get("filter") ?? ""}
            onChange={(e) => update({ filter: e.target.value || null })}
            className="h-9 rounded-lg border bg-card px-3 text-sm outline-none"
          >
            <option value="">{filterLabel} : tous</option>
            {filters.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
        )}
        <select
          aria-label="Tri"
          value={params.get("sort") ?? ""}
          onChange={(e) => update({ sort: e.target.value || null })}
          className="h-9 rounded-lg border bg-card px-3 text-sm outline-none"
        >
          <option value="">Plus récents</option>
          <option value="oldest">Plus anciens</option>
        </select>
        {exportHref && (
          <Button
            variant="outline"
            size="sm"
            className="h-9"
            render={<a href={`${exportHref}?${params.toString()}`} />}
            nativeButton={false}
          >
            <Download /> Export CSV
          </Button>
        )}
      </div>
    </div>
  );
}
