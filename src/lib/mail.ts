import "server-only";
import nodemailer from "nodemailer";

/**
 * Envoi d'e-mails transactionnels via SMTP.
 * Sans configuration SMTP, les e-mails sont simplement journalisés (pratique en développement).
 */
const transporter = process.env.SMTP_HOST
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } : undefined,
    })
  : null;

const escape = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function sendNotification(options: {
  to: string;
  subject: string;
  title: string;
  rows: [string, string | null | undefined][];
  body?: string;
  cta?: { label: string; url: string };
  replyTo?: string;
}) {
  const rows = options.rows
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#64748b;white-space:nowrap;vertical-align:top">${escape(k)}</td><td style="padding:6px 0;color:#0f172a">${escape(String(v))}</td></tr>`,
    )
    .join("");
  const html = `<!doctype html><html><body style="margin:0;background:#f4f7f5;font-family:Inter,Segoe UI,Arial,sans-serif">
  <div style="max-width:560px;margin:32px auto;background:#fff;border-radius:14px;overflow:hidden;border:1px solid #e2e8f0">
    <div style="background:#06140f;padding:20px 28px;color:#fff;font-weight:600;letter-spacing:.2px">
      <span style="display:inline-block;width:8px;height:8px;border-radius:9px;background:#22c38a;margin-right:8px"></span>Yokkute Labs
    </div>
    <div style="padding:28px">
      <h1 style="font-size:18px;margin:0 0 16px;color:#0f172a">${escape(options.title)}</h1>
      <table style="font-size:14px;border-collapse:collapse">${rows}</table>
      ${options.body ? `<div style="margin-top:18px;padding:16px;background:#f8fafc;border-radius:10px;font-size:14px;line-height:1.6;color:#0f172a;white-space:pre-wrap">${escape(options.body)}</div>` : ""}
      ${options.cta ? `<a href="${escape(options.cta.url)}" style="display:inline-block;margin-top:22px;background:#0f9d68;color:#fff;text-decoration:none;padding:10px 18px;border-radius:9px;font-size:14px;font-weight:600">${escape(options.cta.label)}</a>` : ""}
    </div>
  </div></body></html>`;

  if (!transporter) {
    console.info(`[mail] (SMTP non configuré) → ${options.to} : ${options.subject}`);
    return;
  }
  try {
    await transporter.sendMail({
      from: process.env.MAIL_FROM ?? "Yokkute Labs <no-reply@yokkutelabs.com>",
      to: options.to,
      replyTo: options.replyTo,
      subject: options.subject,
      html,
    });
  } catch (error) {
    console.error("[mail] envoi impossible", error);
  }
}
