"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const normalize = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export function FaqList({
  items,
  searchLabel,
  emptyLabel,
}: {
  items: { id: string; question: string; answer: string }[];
  searchLabel: string;
  emptyLabel: string;
}) {
  const [query, setQuery] = useState("");
  const shown = useMemo(() => {
    const q = normalize(query.trim());
    return q ? items.filter((i) => normalize(`${i.question} ${i.answer}`).includes(q)) : items;
  }, [items, query]);

  return (
    <div>
      <label className="relative block">
        <span className="sr-only">{searchLabel}</span>
        <Search className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={searchLabel}
          className="h-12 w-full rounded-2xl border bg-card pr-4 pl-11 text-sm shadow-xs transition outline-none focus:border-brand/50 focus:ring-4 focus:ring-brand/10"
        />
      </label>
      {shown.length === 0 ? (
        <p className="mt-8 text-center text-muted-foreground">{emptyLabel}</p>
      ) : (
        <Accordion className="mt-6 overflow-hidden rounded-2xl border bg-card">
          {shown.map((item) => (
            <AccordionItem key={item.id} value={item.id} className="border-b px-5 last:border-b-0 sm:px-6">
              <AccordionTrigger className="py-5 text-left text-base font-medium hover:no-underline">{item.question}</AccordionTrigger>
              <AccordionContent className="pb-5 text-[15px] leading-relaxed text-muted-foreground">{item.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}
    </div>
  );
}
