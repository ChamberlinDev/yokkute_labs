import { NextResponse } from "next/server";
import { z } from "zod";
import { chatbotReply } from "@/lib/chatbot";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  message: z.string().trim().min(1).max(1200),
  locale: z.enum(["fr", "en"]).default("fr"),
  history: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(2000) }))
    .max(12)
    .default([]),
});

export async function POST(request: Request) {
  if (!(await rateLimit("chatbot", 30, 60_000))) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const { message, locale, history } = parsed.data;
  const result = await chatbotReply(message, history.slice(-8), locale);
  return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
}
