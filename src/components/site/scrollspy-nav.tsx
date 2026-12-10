"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/** Sommaire collant qui suit la section visible. */
export function ScrollspyNav({ items, title }: { items: { id: string; label: string }[]; title?: string }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    items.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav aria-label={title} className="text-sm">
      {title && <p className="mb-3 font-mono text-xs tracking-wider text-muted-foreground uppercase">{title}</p>}
      <ul className="relative space-y-1 border-l">
        {items.map((item, i) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className={cn(
                "-ml-px flex items-center gap-3 border-l-2 border-transparent py-1.5 pl-4 text-muted-foreground transition-colors hover:text-foreground",
                active === item.id && "border-brand font-medium text-foreground",
              )}
            >
              <span className="font-mono text-[11px] opacity-60">{String(i + 1).padStart(2, "0")}</span>
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
