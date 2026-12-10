import "server-only";
import type { Locale } from "@/lib/i18n/config";
import { getFaqs, getServices, getTeam, type PublicService, type PublicTeamMember } from "@/lib/content";
import { getSettings, localized, type Settings } from "@/lib/settings";
import { detectExtraLanguage, extraLanguageReply } from "@/lib/chatbot-languages";

/**
 * Assistant du site : moteur à règles, sans appel externe (aucun service d'IA externe).
 * Les réponses s'appuient uniquement sur le contenu publié (services, équipe, FAQ, paramètres) :
 * il ne peut donc rien inventer, et tout ce qui est modifié dans l'admin est pris en compte.
 */

export type ChatTurn = { role: "user" | "assistant"; content: string };
export type ChatReply = { reply: string; actions?: { label: string; href: string }[] };

export const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const tokens = (text: string) => normalize(text).split(" ").filter(Boolean);

const STOP = new Set(
  "les des une un de du la le et en est pour que qui quoi vous nous votre vos avec dans sur par pas plus faire comment quel quelle quels quelles avez etes the and for you your are what how with can does do this that have from".split(
    " ",
  ),
);
const meaningful = (text: string) => tokens(text).filter((t) => t.length >= 3 && !STOP.has(t));

/** Score de recouvrement entre la question et un texte de référence (mots significatifs). */
function overlap(query: string[], reference: string) {
  const ref = new Set(meaningful(reference));
  let score = 0;
  for (const t of query) {
    if (ref.has(t)) score += 1;
    else if (t.length >= 5 && [...ref].some((r) => r.startsWith(t.slice(0, 4)))) score += 0.5;
  }
  return score;
}

const has = (text: string, pattern: RegExp) => pattern.test(text);

type Ctx = {
  locale: Locale;
  settings: Settings;
  services: PublicService[];
  team: PublicTeamMember[];
  faqs: { question: string; answer: string }[];
};

const T = {
  fr: {
    contactCta: "Nous contacter",
    auditCta: "Demander l'audit gratuit",
    servicesCta: "Voir les services",
    careersCta: "Postuler",
    whatsappCta: "WhatsApp",
    teamCta: "Découvrir l'équipe",
    faqCta: "Voir la FAQ",
    privacyCta: "Politique de confidentialité",
    partnersCta: "Nos partenaires",
  },
  en: {
    contactCta: "Contact us",
    auditCta: "Request the free audit",
    servicesCta: "See our services",
    careersCta: "Apply",
    whatsappCta: "WhatsApp",
    teamCta: "Meet the team",
    faqCta: "Read the FAQ",
    privacyCta: "Privacy policy",
    partnersCta: "Our partners",
  },
};

function serviceReply(ctx: Ctx, s: PublicService): ChatReply {
  const fr = ctx.locale === "fr";
  const parts = [`**${s.title}** — ${s.description}`];
  if (s.audience) parts.push(`${fr ? "Pour qui" : "Who it's for"} : ${s.audience}`);
  if (s.deliverables.length) parts.push(`${fr ? "Livrables" : "Deliverables"} : ${s.deliverables.join(", ")}.`);
  return {
    reply: parts.join("\n\n"),
    actions: [
      { label: fr ? "Parler de ce service" : "Discuss this service", href: `/contact?service=${s.slug}` },
      { label: fr ? "En savoir plus" : "Learn more", href: `/services#${s.slug}` },
    ],
  };
}

function memberReply(ctx: Ctx, m: PublicTeamMember): ChatReply {
  const fr = ctx.locale === "fr";
  const lines = [`**${m.name}** — ${m.role}.`];
  if (m.bio) lines.push(m.bio);
  return {
    reply: lines.join("\n\n"),
    actions: [
      { label: T[ctx.locale].teamCta, href: "/a-propos#equipe" },
      ...(m.linkedinUrl ? [{ label: fr ? "Profil LinkedIn" : "LinkedIn profile", href: m.linkedinUrl }] : []),
    ],
  };
}

export async function chatbotReply(message: string, history: ChatTurn[], locale: Locale): Promise<ChatReply> {
  const [settings, services, team, faqs] = await Promise.all([getSettings(), getServices(locale), getTeam(locale), getFaqs(locale)]);
  const ctx: Ctx = { locale, settings, services, team, faqs };
  const fr = locale === "fr";
  const t = T[locale];
  const text = normalize(message);
  const query = meaningful(message);
  const email = settings.contact_email;
  const rhEmail = settings.rh_email || email;
  const phone = settings.contact_phone;
  const address = localized(settings, "contact_address", locale);
  const contact = { label: t.contactCta, href: "/contact" };
  const whatsapp = settings.whatsapp_number ? { label: t.whatsappCta, href: `https://wa.me/${settings.whatsapp_number}` } : null;
  const lastAssistant = [...history].reverse().find((h) => h.role === "assistant")?.content ?? "";

  // ── Espagnol, italien, arabe : réponses dédiées (le site lui-même est en français et en anglais)
  const extra = detectExtraLanguage(message);
  if (extra) {
    return extraLanguageReply(extra, message, {
      services,
      team,
      email,
      rhEmail,
      phone,
      address,
      whatsapp: settings.whatsapp_number || null,
    });
  }

  // ── Présentation de l'assistant
  if (has(text, /(qui es tu|t es qui|tu es qui|ton nom|tu t appelles|ton prenom|es tu un robot|es tu humain|your name|who are you|are you a (bot|robot|human))/)) {
    return {
      reply: fr
        ? "Je suis **Edouard**, l'assistant virtuel de Yokkute Labs. Je réponds à vos questions sur nos services, l'audit gratuit ou l'équipe, et je peux vous mettre en relation avec un conseiller humain."
        : "I'm **Edouard**, Yokkute Labs' virtual assistant. I can answer questions about our services, the free audit or the team, and connect you with a human advisor.",
      actions: [contact],
    };
  }

  // ── Salutations et politesse
  if (has(text, /^(bonjour|bonsoir|salut|hello|hi|hey|coucou|salam|asalaa?m)\b/) && query.length <= 2) {
    return {
      reply: fr
        ? "Bonjour ! Je peux vous présenter nos services, vous aider à choisir le bon point de départ ou vous mettre en relation avec l'équipe. Quel est votre besoin principal ?"
        : "Hello! I can walk you through our services, help you pick the right starting point, or connect you with the team. What's your main need?",
    };
  }
  if (has(text, /^(merci|thanks|thank you|jerejef|super|parfait|top|genial)\b/)) {
    return {
      reply: fr
        ? "Avec plaisir ! N'hésitez pas si vous avez d'autres questions. Pour aller plus loin, l'équipe répond sous 24 h ouvrées."
        : "You're welcome! Feel free to ask anything else. The team replies within 24 business hours.",
      actions: [contact],
    };
  }

  // ── Suite d'une proposition de brief
  if (has(text, /^(oui|ok|okay|d accord|dac|vas y|go|yes|sure|please)$/) && /brief/i.test(lastAssistant)) {
    return {
      reply: fr
        ? "Voici un brief simple à nous envoyer :\n1. Votre secteur et votre activité\n2. Le besoin : ce que vous voulez résoudre ou lancer\n3. Le contexte : outils actuels, blocages, urgence\n4. L'objectif à 90 jours\n5. Votre budget ou niveau de priorité, si vous l'avez"
        : "Here's a simple brief you can send us:\n1. Your sector and business\n2. The need: what you want to solve or launch\n3. Context: current tools, blockers, urgency\n4. Your 90-day goal\n5. Budget or priority level, if known",
      actions: [contact],
    };
  }

  // ── Équipe : un membre précis
  const member = team.find((m) => {
    const parts = tokens(m.name).filter((p) => p.length >= 3);
    return parts.length > 0 && parts.some((p) => text.split(" ").includes(p));
  });
  if (member) return memberReply(ctx, member);
  const byRole = has(text, /\b(ceo|cto|coo|fondateur|founder|directeur|director|dg|responsable|lead)\b/)
    ? team.find((m) => overlap(query, m.role) >= 1)
    : undefined;
  if (byRole) return memberReply(ctx, byRole);

  // ── Intentions prioritaires
  if (has(text, /recrut|emploi|job|poste|carriere|career|candidat|postuler|apply|hiring|stage|intern|\bcv\b/)) {
    return {
      reply: fr
        ? `Oui, nous accueillons les candidatures spontanées ! Le formulaire de la page Carrières prend 3 minutes : domaine, expérience, motivation et CV en PDF (10 Mo max). Profils recherchés : développement, data/BI, conseil, gestion de projet, formation, commercial et marketing. Contact RH : ${rhEmail}.`
        : `Yes, we welcome spontaneous applications! The Careers form takes 3 minutes: field, experience, motivation and a PDF résumé (10 MB max). We look for developers, data/BI, consultants, project managers, trainers, sales and marketing profiles. HR contact: ${rhEmail}.`,
      actions: [{ label: t.careersCta, href: "/rejoindre" }],
    };
  }
  if (has(text, /audit/) && has(text, /gratuit|free|comment|how|deroul|process|etape|step|cout|prix|price/)) {
    const audit = services.find((s) => s.slug.includes("audit"));
    return {
      reply: fr
        ? "L'audit est notre point de départ recommandé, et le premier échange est gratuit et sans engagement. Nous passons au crible vos outils, vos processus, votre présence en ligne et votre maturité data, puis vous recevez un diagnostic clair et une feuille de route priorisée sur 90 jours."
        : "The audit is our recommended starting point, and the first conversation is free with no commitment. We review your tools, processes, online presence and data maturity, then deliver a clear diagnosis and a prioritised 90-day roadmap.",
      actions: [
        { label: t.auditCta, href: "/contact?besoin=audit" },
        ...(audit ? [{ label: fr ? "Détail de l'audit" : "Audit details", href: `/services#${audit.slug}` }] : []),
      ],
    };
  }
  if (has(text, /\b(prix|tarif|cout|combien|budget|devis|price|pricing|cost|quote|fcfa|cfa)\b/)) {
    return {
      reply: fr
        ? "Chaque accompagnement est construit sur mesure : le prix dépend du périmètre, de la durée et du nombre de personnes concernées. Le premier échange est gratuit : décrivez-nous votre besoin et nous vous ferons une proposition claire, sans engagement."
        : "Every engagement is tailor-made: pricing depends on scope, duration and the number of people involved. The first conversation is free: tell us about your need and we'll send a clear proposal, with no commitment.",
      actions: [contact],
    };
  }
  if (has(text, /delai|duree|combien de temps|how long|timeline|deadline|livraison|delivery/)) {
    return {
      reply: fr
        ? "Le délai dépend du périmètre. À titre indicatif : un audit prend 1 à 3 semaines, un site vitrine 2 à 4 semaines, et une intégration (ERP, CRM, IA) ou un projet de transformation plus large plusieurs mois. Nous fixons un planning clair dès le cadrage."
        : "It depends on scope. As a guide: an audit takes 1 to 3 weeks, a showcase website 2 to 4 weeks, and an integration (ERP, CRM, AI) or a broader transformation several months. We set a clear schedule during scoping.",
      actions: [contact],
    };
  }
  if (has(text, /rgpd|gdpr|donnees personnelles|personal data|confidentialite|privacy|vie privee/)) {
    return {
      reply: fr
        ? "La protection des données est une priorité. Notre politique détaille les données collectées, leurs finalités, les durées de conservation, les mesures de sécurité et vos droits (accès, rectification, suppression)."
        : "Data protection is a priority. Our policy details what we collect, why, retention periods, security measures and your rights (access, correction, deletion).",
      actions: [{ label: t.privacyCta, href: "/rgpd" }],
    };
  }
  if (has(text, /partenai|partner|client|reference/)) {
    return {
      reply: fr
        ? "Nous travaillons avec des partenaires technologiques, des institutions et des entreprises de toutes tailles. Vous souhaitez devenir partenaire ? Proposez-nous une collaboration, nous étudions chaque demande."
        : "We work with technology partners, institutions and companies of all sizes. Want to become a partner? Send us a proposal, we review every request.",
      actions: [
        { label: t.partnersCta, href: "/partenaires" },
        { label: fr ? "Proposer un partenariat" : "Propose a partnership", href: "/contact?besoin=partenariat" },
      ],
    };
  }
  if (has(text, /oriente|hesit|ne sais pas|sais pas|pas sur|quel service|par ou commencer|don t know|not sure|which service|where to start/)) {
    return {
      reply: fr
        ? "Pas de souci, c'est fréquent ! Décrivez-moi en une phrase votre situation (ex. « nos ventes sont suivies sur Excel ») et je vous indiquerai le service adapté. Sinon, un conseiller peut vous orienter directement."
        : "No problem, that's common! Describe your situation in one sentence (e.g. \"our sales are tracked in Excel\") and I'll point you to the right service. Or an advisor can guide you directly.",
      actions: [{ label: fr ? "Être orienté par un conseiller" : "Talk to an advisor", href: "/contact?besoin=orientation" }, ...(whatsapp ? [whatsapp] : [])],
    };
  }
  if (has(text, /contact|joindre|email|mail|telephone|phone|numero|whatsapp|appeler|call|rdv|rendez|meeting|adresse|address|ou etes|where are/)) {
    return {
      reply: fr
        ? `Vous pouvez nous écrire via la page Contact, par email à ${email} ou par téléphone / WhatsApp au ${phone}. Nous sommes basés à ${address} et répondons sous 24 h ouvrées. Voulez-vous que je vous aide à rédiger un brief court avant l'envoi ?`
        : `You can reach us through the Contact page, by email at ${email} or by phone / WhatsApp at ${phone}. We're based in ${address} and reply within 24 business hours. Would you like help writing a short brief first?`,
      actions: [contact, ...(whatsapp ? [whatsapp] : [])],
    };
  }
  // ── Un service précis (titre, accroche, description, livrables)
  const scored = services
    .map((s) => ({
      s,
      score:
        overlap(query, s.title) * 3 +
        overlap(query, `${s.badge ?? ""} ${s.audience ?? ""}`) +
        overlap(query, `${s.description} ${s.deliverables.join(" ")}`) * 0.7 +
        (text.includes(normalize(s.title)) ? 5 : 0),
    }))
    .sort((a, b) => b.score - a.score);
  if (scored[0] && scored[0].score >= 2.5) return serviceReply(ctx, scored[0].s);

  if (has(text, /votre equipe|\bequipe\b|\bteam\b|qui etes|a propos|about us|fondateur|founder|membres|members/)) {
    const names = team.slice(0, 4).map((m) => `${m.name} (${m.role})`).join(", ");
    return {
      reply: fr
        ? `Yokkute Labs est une agence de transformation numérique basée à Dakar, composée de praticiens : stratèges, développeurs, data analysts, formateurs.${names ? ` Parmi nous : ${names}.` : ""}`
        : `Yokkute Labs is a Dakar-based digital transformation agency made up of practitioners: strategists, developers, data analysts and trainers.${names ? ` Among us: ${names}.` : ""}`,
      actions: [{ label: t.teamCta, href: "/a-propos" }],
    };
  }
  if (has(text, /maintenance|suivi apres|support|apres livraison|after delivery|evolutions?\b/)) {
    return {
      reply: fr
        ? "Oui, nous assurons le suivi après livraison : maintenance, corrections, mises à jour et évolutions. Nous mesurons aussi l'impact avec vous : notre objectif est que la solution soit réellement adoptée."
        : "Yes, we provide post-delivery support: maintenance, fixes, updates and improvements. We also measure impact with you, because our goal is real adoption.",
      actions: [contact],
    };
  }

  // ── Liste des services
  if (has(text, /service|offre|prestation|expertise|que faites|what do you do|propose|offer/)) {
    return {
      reply:
        (fr ? "Nous intervenons sur 7 domaines complémentaires :\n" : "We work across complementary areas:\n") +
        services.map((s) => `• ${s.title}${s.badge ? ` — ${s.badge}` : ""}`).join("\n") +
        (fr ? "\n\nDites-moi votre situation et je vous indique le meilleur point de départ." : "\n\nTell me about your situation and I'll suggest the best starting point."),
      actions: [{ label: t.servicesCta, href: "/services" }],
    };
  }

  // ── FAQ gérée dans l'admin
  const faq = faqs.map((f) => ({ f, score: overlap(query, f.question) * 2 + overlap(query, f.answer) * 0.5 })).sort((a, b) => b.score - a.score)[0];
  if (faq && faq.score >= 2) {
    return { reply: faq.f.answer, actions: [{ label: t.faqCta, href: "/faq" }] };
  }
  if (scored[0] && scored[0].score >= 1.5) return serviceReply(ctx, scored[0].s);

  // ── Repli
  return {
    reply: fr
      ? "Je n'ai pas de réponse précise à cette question, mais l'équipe peut vous répondre rapidement. Vous pouvez aussi me demander : nos services, l'audit gratuit, les délais, le recrutement ou nos coordonnées."
      : "I don't have a precise answer to that, but the team can reply quickly. You can also ask me about our services, the free audit, timelines, careers or how to reach us.",
    actions: [contact, ...(whatsapp ? [whatsapp] : [])],
  };
}
