"use client";

import { Fragment, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, MessageCircle, RotateCcw, SendHorizontal, X } from "lucide-react";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

type Action = { label: string; href: string };
type Msg = { role: "user" | "assistant"; content: string; actions?: Action[] };

const STORAGE = "yk-chat";

/** Rendu minimal : **gras** et retours à la ligne (aucun HTML injecté). */
function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split("\n").map((line, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {line.split(/(\*\*[^*]+\*\*)/g).map((part, j): ReactNode =>
            part.startsWith("**") && part.endsWith("**") ? <strong key={j}>{part.slice(2, -2)}</strong> : part,
          )}
        </Fragment>
      ))}
    </>
  );
}

export function Chatbot({ locale, t }: { locale: Locale; t: Dictionary["chatbot"] }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Conversation conservée le temps de la session de navigation.
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE);
      if (saved) setMessages(JSON.parse(saved) as Msg[]); // eslint-disable-line react-hooks/set-state-in-effect
    } catch {}
  }, []);
  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE, JSON.stringify(messages.slice(-30)));
    } catch {}
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, pending]);
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || pending) return;
    const history = messages.map(({ role, content }) => ({ role, content }));
    setMessages((m) => [...m, { role: "user", content }]);
    setInput("");
    setPending(true);
    try {
      const res = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: content, locale, history }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as { reply: string; actions?: Action[] };
      setMessages((m) => [...m, { role: "assistant", content: data.reply, actions: data.actions }]);
    } catch {
      setMessages((m) => [...m, { role: "assistant", content: t.error, actions: [{ label: "Contact", href: "/contact" }] }]);
    } finally {
      setPending(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void send(input);
  };

  const href = (h: string) => (h.startsWith("/") ? `/${locale}${h}` : h);

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-modal="false"
            aria-label={t.title}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="fixed right-3 bottom-24 z-50 flex h-[min(36rem,calc(100dvh-8rem))] w-[calc(100vw-1.5rem)] origin-bottom-right flex-col overflow-hidden rounded-3xl border bg-background shadow-2xl sm:right-6 sm:w-96"
          >
            <header className="dark relative flex items-center gap-3 overflow-hidden bg-background px-4 py-3.5 text-foreground">
              <div className="absolute -top-10 -left-10 size-32 rounded-full bg-brand/40 blur-2xl" aria-hidden />
              <span className="relative flex size-9 items-center justify-center rounded-xl bg-white p-1">
                <Image src="/brand/mark.png" alt="" width={28} height={28} />
              </span>
              <div className="relative min-w-0 flex-1">
                <p className="font-semibold tracking-tight">{t.title}</p>
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="size-1.5 rounded-full bg-brand-glow" /> {t.subtitle}
                </p>
              </div>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMessages([])}
                  className="relative rounded-lg p-1.5 text-muted-foreground hover:bg-white/10 hover:text-foreground"
                  aria-label={locale === "fr" ? "Nouvelle conversation" : "New conversation"}
                  title={locale === "fr" ? "Nouvelle conversation" : "New conversation"}
                >
                  <RotateCcw className="size-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="relative rounded-lg p-1.5 text-muted-foreground hover:bg-white/10 hover:text-foreground"
                aria-label={t.close}
              >
                <X className="size-4" />
              </button>
            </header>

            <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-muted/30 px-4 py-4" aria-live="polite">
              <Bubble role="assistant">{t.welcome}</Bubble>
              {messages.length === 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {t.suggestions.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => send(s)}
                      className="rounded-full border bg-background px-3 py-1.5 text-left text-xs transition-colors hover:border-brand/50 hover:text-brand"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
              {messages.map((m, i) => (
                <div key={i} className="space-y-2">
                  <Bubble role={m.role}>
                    <RichText text={m.content} />
                  </Bubble>
                  {m.actions && m.actions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {m.actions.map((a) => {
                        const external = !a.href.startsWith("/");
                        const cls =
                          "inline-flex items-center gap-1 rounded-full bg-brand/10 px-3 py-1.5 text-xs font-medium text-brand transition-colors hover:bg-brand hover:text-white";
                        return external ? (
                          <a key={a.href} href={a.href} target="_blank" rel="noreferrer" className={cls}>
                            {a.label} <ArrowUpRight className="size-3" />
                          </a>
                        ) : (
                          <Link key={a.href} href={href(a.href)} className={cls} onClick={() => setOpen(false)}>
                            {a.label} <ArrowUpRight className="size-3" />
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
              {pending && (
                <Bubble role="assistant">
                  <span className="flex gap-1 py-1" aria-label="…">
                    {[0, 1, 2].map((d) => (
                      <span key={d} className="size-1.5 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: `${d * 120}ms` }} />
                    ))}
                  </span>
                </Bubble>
              )}
            </div>

            <form onSubmit={onSubmit} className="border-t bg-background p-3">
              <div className="flex items-end gap-2 rounded-2xl border bg-muted/30 p-1.5 focus-within:ring-3 focus-within:ring-ring/40">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      void send(input);
                    }
                  }}
                  rows={1}
                  maxLength={1200}
                  placeholder={t.placeholder}
                  aria-label={t.placeholder}
                  className="max-h-28 min-h-9 flex-1 resize-none bg-transparent px-2 py-2 text-sm outline-none"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || pending}
                  aria-label={t.send}
                  className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand text-white transition-opacity disabled:opacity-40"
                >
                  <SendHorizontal className="size-4" />
                </button>
              </div>
              <p className="mt-2 text-center text-[11px] text-muted-foreground">{t.disclaimer}</p>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? t.close : t.open}
        aria-expanded={open}
        className="group fixed right-4 bottom-5 z-50 flex size-14 items-center justify-center rounded-full bg-brand text-white shadow-lg shadow-brand/30 transition-transform hover:scale-105 sm:right-6 sm:bottom-6"
      >
        {!open && <span className="absolute inset-0 animate-[pulse-ring_2.4s_ease-out_infinite] rounded-full bg-brand/40" aria-hidden />}
        {open ? <X className="relative size-6" /> : <MessageCircle className="relative size-6" />}
      </button>
    </>
  );
}

function Bubble({ role, children }: { role: Msg["role"]; children: ReactNode }) {
  return (
    <div className={cn("flex", role === "user" && "justify-end")}>
      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
          role === "user" ? "rounded-br-md bg-brand text-white" : "rounded-bl-md border bg-background",
        )}
      >
        {children}
      </div>
    </div>
  );
}
