"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, FileText } from "lucide-react";
import { toast } from "sonner";
import { formatDistanceToNowStrict } from "date-fns";
import { fr } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TONE_CLASSES } from "@/lib/admin/labels";
import { cn } from "@/lib/utils";

export type RequestRow = {
  id: string;
  name: string;
  email: string;
  subtitle?: string | null;
  tag: string;
  status: string;
  createdAt: Date;
  unread: boolean;
  hasFile?: boolean;
};

type StatusMap = Record<string, { label: string; tone: keyof typeof TONE_CLASSES }>;

/** Tableau des demandes : sélection multiple, changement de statut groupé, ligne cliquable. */
export function RequestTable({
  rows,
  statuses,
  basePath,
  onBulkStatus,
}: {
  rows: RequestRow[];
  statuses: StatusMap;
  basePath: string;
  onBulkStatus: (ids: string[], status: never) => Promise<void>;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [pending, start] = useTransition();
  const all = rows.length > 0 && selected.length === rows.length;

  const bulk = (status: string) =>
    start(async () => {
      await onBulkStatus(selected, status as never);
      toast.success(`${selected.length} élément${selected.length > 1 ? "s" : ""} → ${statuses[status].label}`);
      setSelected([]);
      router.refresh();
    });

  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-xs">
      <div className="flex h-12 items-center gap-3 border-b bg-muted/30 px-4">
        <Checkbox
          aria-label="Tout sélectionner"
          checked={all}
          indeterminate={selected.length > 0 && !all}
          onCheckedChange={(v) => setSelected(v ? rows.map((r) => r.id) : [])}
        />
        {selected.length > 0 ? (
          <>
            <span className="text-sm font-medium">{selected.length} sélectionné(s)</span>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button size="sm" variant="outline" disabled={pending} />}>
                Changer le statut <ChevronDown />
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {Object.entries(statuses).map(([value, s]) => (
                  <DropdownMenuItem key={value} onClick={() => bulk(value)}>
                    {s.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        ) : (
          <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Demande</span>
        )}
      </div>
      <ul className="divide-y">
        {rows.map((row) => {
          const status = statuses[row.status];
          const checked = selected.includes(row.id);
          return (
            <li
              key={row.id}
              className={cn(
                "group relative flex cursor-pointer items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/40",
                checked && "bg-brand/5",
              )}
              onClick={() => router.push(`${basePath}/${row.id}`)}
            >
              <span onClick={(e) => e.stopPropagation()} className="flex">
                <Checkbox
                  aria-label={`Sélectionner ${row.name}`}
                  checked={checked}
                  onCheckedChange={(v) => setSelected((s) => (v ? [...s, row.id] : s.filter((id) => id !== row.id)))}
                />
              </span>
              <span className={cn("size-2 shrink-0 rounded-full", row.unread ? "bg-brand" : "bg-transparent")} aria-hidden />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <a
                    href={`${basePath}/${row.id}`}
                    onClick={(e) => e.stopPropagation()}
                    className={cn("truncate text-sm", row.unread ? "font-semibold" : "font-medium")}
                  >
                    {row.name}
                  </a>
                  {row.hasFile && <FileText className="size-3.5 shrink-0 text-muted-foreground" aria-label="CV joint" />}
                </div>
                <p className="truncate text-xs text-muted-foreground">
                  {row.email}
                  {row.subtitle ? ` · ${row.subtitle}` : ""}
                </p>
              </div>
              <span className="hidden max-w-44 truncate rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground md:inline">
                {row.tag}
              </span>
              <span className={cn("hidden rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset sm:inline", TONE_CLASSES[status.tone])}>
                {status.label}
              </span>
              <time
                dateTime={row.createdAt.toISOString()}
                title={row.createdAt.toLocaleString("fr-FR")}
                suppressHydrationWarning
                className="w-20 shrink-0 text-right text-xs text-muted-foreground tabular-nums"
              >
                {formatDistanceToNowStrict(row.createdAt, { locale: fr, addSuffix: false })}
              </time>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
