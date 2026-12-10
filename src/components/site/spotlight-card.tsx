"use client";

import type { ComponentProps, MouseEvent } from "react";
import { cn } from "@/lib/utils";

/** Carte avec halo lumineux qui suit la souris (effet « spotlight »). */
export function SpotlightCard({ className, children, ...props }: ComponentProps<"div">) {
  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--y", `${e.clientY - rect.top}px`);
  };
  return (
    <div
      onMouseMove={onMove}
      className={cn(
        "group/spot relative overflow-hidden rounded-3xl border bg-card transition-shadow hover:shadow-lg",
        "before:pointer-events-none before:absolute before:inset-0 before:opacity-0 before:transition-opacity before:duration-300 hover:before:opacity-100",
        "before:bg-[radial-gradient(420px_circle_at_var(--x)_var(--y),rgb(15_157_104/0.12),transparent_45%)]",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
