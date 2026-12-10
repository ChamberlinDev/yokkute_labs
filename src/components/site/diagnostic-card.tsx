"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, Loader2 } from "lucide-react";
import type { Dictionary } from "@/lib/i18n";

/** Carte « terminal » animée illustrant le diagnostic numérique. */
export function DiagnosticCard({ t }: { t: Dictionary["home"]["hero"]["terminal"] }) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(reduce ? t.lines.length : 0);
  const score = 72;

  useEffect(() => {
    if (reduce) return;
    const timer = setInterval(() => {
      setStep((s) => (s >= t.lines.length + 3 ? 0 : s + 1));
    }, 900);
    return () => clearInterval(timer);
  }, [reduce, t.lines.length]);

  const done = step >= t.lines.length;

  return (
    <div className="border-beam relative rounded-2xl bg-card/80 shadow-[0_30px_80px_-20px_rgb(34_195_138/0.35)] backdrop-blur-xl">
      <div className="flex items-center gap-2 border-b px-4 py-3">
        <span className="size-2.5 rounded-full bg-[#ff5f57]" />
        <span className="size-2.5 rounded-full bg-[#febc2e]" />
        <span className="size-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-3 font-mono text-xs text-muted-foreground">~/{t.title}</span>
      </div>
      <div className="space-y-3 p-5 font-mono text-[13px]">
        <p className="text-muted-foreground">
          <span className="text-brand-glow">$</span> yokkute audit --entreprise=<span className="text-foreground">vous</span>
        </p>
        <ul className="space-y-2.5">
          {t.lines.map((line, i) => {
            const state = step > i ? "done" : step === i ? "running" : "pending";
            return (
              <li key={line.label} className="flex items-center justify-between gap-4">
                <span className="flex items-center gap-2.5">
                  <span className="flex size-4 items-center justify-center">
                    {state === "done" ? (
                      <Check className="size-3.5 text-brand-glow" />
                    ) : state === "running" ? (
                      <Loader2 className="size-3.5 animate-spin text-muted-foreground" />
                    ) : (
                      <span className="size-1.5 rounded-full bg-muted-foreground/40" />
                    )}
                  </span>
                  <span className={state === "pending" ? "text-muted-foreground/60" : "text-foreground"}>{line.label}</span>
                </span>
                <span className={state === "done" ? "text-brand-glow" : "text-muted-foreground/50"}>
                  {state === "done" ? line.value : "…"}
                </span>
              </li>
            );
          })}
        </ul>
        <div className="mt-2 rounded-xl border bg-background/60 p-4">
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-muted-foreground">{t.score}</span>
            <span className="text-lg font-semibold text-foreground tabular-nums">
              {done ? score : Math.round((score * step) / t.lines.length)}
              <span className="text-xs text-muted-foreground">/100</span>
            </span>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-brand to-brand-glow"
              animate={{ width: `${done ? score : (score * step) / t.lines.length}%` }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            />
          </div>
          <div className="mt-3 grid grid-cols-12 gap-1" aria-hidden>
            {Array.from({ length: 24 }).map((_, i) => (
              <span
                key={i}
                className="h-5 rounded-[3px] bg-brand-glow transition-opacity duration-500"
                style={{ opacity: done ? 0.15 + ((i * 37) % 85) / 100 : 0.08 }}
              />
            ))}
          </div>
        </div>
        <p className={`flex items-center gap-2 text-xs transition-opacity ${done ? "opacity-100" : "opacity-0"}`}>
          <span className="size-1.5 rounded-full bg-brand-glow" /> {t.status}
        </p>
      </div>
    </div>
  );
}
