"use client";

import { motion } from "motion/react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function FormSuccess({ title, message, again, onReset }: { title: string; message: string; again: string; onReset: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center py-12 text-center"
      role="status"
    >
      <span className="relative flex size-16 items-center justify-center">
        <span className="absolute inset-0 animate-pulse-ring rounded-full bg-brand/30" />
        <span className="relative flex size-16 items-center justify-center rounded-full bg-brand text-white">
          <CheckCircle2 className="size-8" />
        </span>
      </span>
      <h3 className="mt-6 text-2xl font-semibold tracking-tight">{title}</h3>
      <p className="mt-2 max-w-sm text-muted-foreground">{message}</p>
      <Button variant="outline" className="mt-6 h-10 rounded-xl px-4" onClick={onReset}>
        {again}
      </Button>
    </motion.div>
  );
}
