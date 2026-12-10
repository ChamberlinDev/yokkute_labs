"use client";

import { useState, type ComponentProps, type KeyboardEvent } from "react";
import { ArrowBigUp, Eye, EyeOff } from "lucide-react";
import { TextInput } from "@/components/shared/form-controls";
import { cn } from "@/lib/utils";

/** Champ mot de passe : bouton afficher/masquer et alerte « Verr. Maj activée ». */
export function PasswordInput({
  id,
  className,
  onKeyUp,
  onBlur,
  ...props
}: ComponentProps<typeof TextInput> & { id: string }) {
  const [show, setShow] = useState(false);
  const [capsLock, setCapsLock] = useState(false);

  const detectCaps = (e: KeyboardEvent<HTMLInputElement>) => {
    setCapsLock(e.getModifierState?.("CapsLock") ?? false);
    onKeyUp?.(e);
  };

  return (
    <div className="grid gap-1.5">
      <div className="relative">
        <TextInput
          id={id}
          type={show ? "text" : "password"}
          className={cn("pr-11", className)}
          onKeyUp={detectCaps}
          onKeyDown={detectCaps}
          onBlur={(e) => {
            setCapsLock(false);
            onBlur?.(e);
          }}
          spellCheck={false}
          autoCapitalize="none"
          {...props}
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-xl text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
          aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          aria-pressed={show}
          aria-controls={id}
        >
          {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
      {capsLock && (
        <p className="flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-300" role="status">
          <ArrowBigUp className="size-3.5" aria-hidden />
          Verrouillage majuscules activé
        </p>
      )}
    </div>
  );
}
