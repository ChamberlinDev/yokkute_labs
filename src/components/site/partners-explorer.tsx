"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PartnerCard, PartnerShowcase } from "@/components/site/partner-card";
import type { PublicPartner } from "@/lib/content";
import { cn } from "@/lib/utils";

type Kind = PublicPartner["kind"];

export function PartnersExplorer({
  partners,
  kinds,
  allLabel,
  featuredLabel,
  emptyLabel,
  visitLabel,
}: {
  partners: PublicPartner[];
  kinds: Record<Kind, string>;
  allLabel: string;
  featuredLabel: string;
  emptyLabel: string;
  visitLabel: string;
}) {
  const [filter, setFilter] = useState<Kind | "ALL">("ALL");
  const available = useMemo(() => (Object.keys(kinds) as Kind[]).filter((k) => partners.some((p) => p.kind === k)), [kinds, partners]);
  const filtered = filter === "ALL" ? partners : partners.filter((p) => p.kind === filter);
  // Les partenaires clés sont mis en vitrine ; les autres restent dans la grille.
  const featured = filtered.filter((p) => p.isFeatured);
  const shown = filtered.filter((p) => !p.isFeatured);

  if (partners.length === 0) {
    return <p className="rounded-3xl border border-dashed p-12 text-center text-muted-foreground">{emptyLabel}</p>;
  }

  return (
    <div>
      {available.length > 1 && (
        <div role="tablist" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
          {(["ALL", ...available] as const).map((k) => {
            const count = k === "ALL" ? partners.length : partners.filter((p) => p.kind === k).length;
            return (
              <button
                key={k}
                role="tab"
                aria-selected={filter === k}
                onClick={() => setFilter(k)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                  filter === k ? "border-foreground bg-foreground text-background" : "bg-background text-muted-foreground hover:text-foreground",
                )}
              >
                {k === "ALL" ? allLabel : kinds[k]}
                <span className={cn("rounded-full px-1.5 font-mono text-[11px]", filter === k ? "bg-background/20" : "bg-muted")}>{count}</span>
              </button>
            );
          })}
        </div>
      )}
      {featured.length > 0 && (
        <div className={cn("grid gap-6", available.length > 1 && "mt-8")}>
          {featured.map((p) => (
            <PartnerShowcase key={p.id} partner={p} kindLabel={kinds[p.kind]} featuredLabel={featuredLabel} visitLabel={visitLabel} />
          ))}
        </div>
      )}
      <motion.ul layout className="mt-8 grid empty:hidden gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {shown.map((p) => (
            <motion.li
              key={p.id}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
            >
              <PartnerCard partner={p} kindLabel={kinds[p.kind]} featuredLabel={featuredLabel} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </div>
  );
}
