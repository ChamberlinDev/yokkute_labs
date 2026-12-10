import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Building2, Mail, MessageCircle } from "lucide-react";
import { db } from "@/lib/db";
import { guard } from "@/lib/admin/action";
import { MESSAGE_STATUS, NEED_LABELS } from "@/lib/admin/labels";
import { deleteMessage, updateMessage } from "@/lib/admin/request-actions";
import { buttonVariants } from "@/components/ui/button";
import { DefinitionList, PageHeader, Panel, Pill } from "@/components/admin/ui";
import { RequestStatusForm } from "@/components/admin/request-status-form";
import { DeleteRequestButton } from "@/components/admin/delete-request-button";

export const metadata: Metadata = { title: "Message" };

export default async function MessagePage({ params }: PageProps<"/admin/messages/[id]">) {
  await guard("ADMIN");
  const { id } = await params;
  let message = await db.contactMessage.findUnique({ where: { id } });
  if (!message) notFound();
  if (!message.readAt) {
    message = await db.contactMessage.update({ where: { id }, data: { readAt: new Date() } });
  }
  const name = `${message.firstName} ${message.lastName}`;
  const status = MESSAGE_STATUS[message.status];
  const wa = message.whatsapp?.replace(/[^\d]/g, "");
  const subject = encodeURIComponent(`Re: votre demande — ${NEED_LABELS[message.need] ?? message.need}`);

  return (
    <>
      <PageHeader
        title={name}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <Pill tone={status.tone}>{status.label}</Pill>
            Reçu le {message.createdAt.toLocaleString("fr-FR", { dateStyle: "long", timeStyle: "short" })}
            {message.locale === "en" && <Pill tone="info">EN</Pill>}
          </span>
        }
        back={{ href: "/admin/messages", label: "Messages" }}
        actions={
          <>
            <a href={`mailto:${message.email}?subject=${subject}`} className={buttonVariants()}>
              <Mail /> Répondre par email
            </a>
            {wa && (
              <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "outline" })}>
                <MessageCircle /> WhatsApp
              </a>
            )}
          </>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem] lg:items-start">
        <div className="grid gap-6">
          <Panel title={NEED_LABELS[message.need] ?? message.need} description={message.orientationRequested ? "Souhaite être orienté par un conseiller" : undefined}>
            <p className="text-[15px] leading-relaxed whitespace-pre-wrap">{message.message}</p>
          </Panel>
          <Panel title="Coordonnées">
            <DefinitionList
              items={[
                ["Email", <a key="e" href={`mailto:${message.email}`} className="text-brand hover:underline">{message.email}</a>],
                ["WhatsApp", message.whatsapp],
                [
                  "Entreprise",
                  message.company && (
                    <span key="c" className="inline-flex items-center gap-1.5">
                      <Building2 className="size-3.5 text-muted-foreground" /> {message.company}
                    </span>
                  ),
                ],
                ["Langue", message.locale === "en" ? "Anglais" : "Français"],
              ]}
            />
          </Panel>
        </div>
        <div className="grid gap-4 lg:sticky lg:top-20">
          <Panel title="Suivi">
            <RequestStatusForm
              action={updateMessage.bind(null, message.id)}
              status={message.status}
              note={message.internalNote}
              statuses={MESSAGE_STATUS}
            />
          </Panel>
          <DeleteRequestButton action={deleteMessage.bind(null, message.id)} label="ce message" />
        </div>
      </div>
    </>
  );
}
