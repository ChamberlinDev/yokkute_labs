import type { PublicService, PublicTeamMember } from "@/lib/content";
import type { ChatReply } from "@/lib/chatbot";

/**
 * Réponses de l'assistant en espagnol, italien et arabe (en plus du français et de l'anglais du site).
 * Couvre l'essentiel : salutations, services, contact, équipe, candidatures, tarifs.
 */
export type ExtraLanguage = "es" | "it" | "ar";

const strip = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const FRENCH = /\b(bonjour|bonsoir|salut|merci|svp|quel|quelle|quels|quelles|comment|pourquoi|vous|votre|vos|proposez|besoin|devis|rejoindre)\b/;
const ENGLISH = /\b(hello|hi|hey|thanks|please|what|how|who|your|you|need|help|price|team)\b/;
const SPANISH = /\b(hola|buenos|buenas|servicios|servicio|contacto|equipo|precio|trabajo|quienes|gracias|necesito|ustedes|empresa|cuanto)\b/;
const ITALIAN = /\b(ciao|buongiorno|buonasera|servizi|servizio|contatto|squadra|prezzo|lavoro|chi siamo|grazie|vorrei|azienda|quanto costa)\b/;

/** Détecte une langue autre que le français ou l'anglais ; null sinon. */
export function detectExtraLanguage(raw: string): ExtraLanguage | null {
  if (/[؀-ۿ]/.test(raw)) return "ar";
  const text = strip(raw);
  if (FRENCH.test(text)) return null;
  if (SPANISH.test(text)) return "es";
  if (ITALIAN.test(text)) return "it";
  if (ENGLISH.test(text)) return null;
  return null;
}

type Data = {
  services: PublicService[];
  team: PublicTeamMember[];
  email: string;
  rhEmail: string;
  phone: string;
  address: string;
  whatsapp: string | null;
};

const COPY = {
  es: {
    hello: "¡Hola! Soy **Edouard**, el asistente de Yokkute Labs. Puedo ayudarle a elegir el servicio adecuado y el siguiente paso. ¿Cuál es su objetivo principal?",
    services: (list: string) => `Nuestros servicios: ${list}. Si me cuenta su contexto, le indico el mejor punto de partida. Le recomendamos empezar por la **auditoría digital gratuita**.`,
    contact: (d: Data) => `Puede escribirnos desde la página de contacto, por correo a ${d.email} o por teléfono/WhatsApp al ${d.phone}. Dirección: ${d.address}.`,
    team: (n: number, names: string) => `Nuestro equipo cuenta con ${n} perfiles, entre ellos: ${names}.`,
    member: (m: PublicTeamMember) => `**${m.name}** — ${m.role}.`,
    careers: (d: Data) => `Puede postular en la página «Rejoindre»: nombre, apellido, email, área, experiencia y mensaje. CV opcional en PDF (máx. 10 MB). Contacto RR. HH.: ${d.rhEmail}.`,
    price: "El precio depende del alcance y de la complejidad del proyecto. La auditoría inicial es gratuita: cuéntenos su contexto y le enviaremos una estimación fiable.",
    fallback: (d: Data) => `Todavía no tengo información suficiente para responder con precisión. Escríbanos desde la página de contacto o a ${d.email}. El sitio está disponible en francés e inglés.`,
    cta: { contact: "Contactarnos", services: "Ver los servicios", team: "Conocer al equipo", careers: "Postular", audit: "Auditoría gratuita" },
  },
  it: {
    hello: "Ciao! Sono **Edouard**, l'assistente di Yokkute Labs. Posso aiutarla a scegliere il servizio giusto e il prossimo passo. Qual è il suo obiettivo principale?",
    services: (list: string) => `I nostri servizi: ${list}. Se mi descrive il suo contesto, le indico il miglior punto di partenza. Consigliamo di iniziare dall'**audit digitale gratuito**.`,
    contact: (d: Data) => `Può contattarci dalla pagina contatti, via email a ${d.email} o per telefono/WhatsApp al ${d.phone}. Indirizzo: ${d.address}.`,
    team: (n: number, names: string) => `Il nostro team conta ${n} profili, tra cui: ${names}.`,
    member: (m: PublicTeamMember) => `**${m.name}** — ${m.role}.`,
    careers: (d: Data) => `Può candidarsi dalla pagina «Rejoindre»: nome, cognome, email, area, esperienza e messaggio. CV facoltativo in PDF (max 10 MB). Contatto HR: ${d.rhEmail}.`,
    price: "Il prezzo dipende dalla portata e dalla complessità del progetto. L'audit iniziale è gratuito: ci descriva il suo contesto e le invieremo una stima affidabile.",
    fallback: (d: Data) => `Non ho ancora abbastanza informazioni per rispondere con precisione. Ci scriva dalla pagina contatti o a ${d.email}. Il sito è disponibile in francese e in inglese.`,
    cta: { contact: "Contattarci", services: "Vedere i servizi", team: "Scoprire il team", careers: "Candidarsi", audit: "Audit gratuito" },
  },
  ar: {
    hello: "مرحبا! أنا **Edouard**، مساعد Yokkute Labs. يمكنني مساعدتك في اختيار الخدمة المناسبة والخطوة التالية. ما هو هدفك الرئيسي؟",
    services: (list: string) => `خدماتنا: ${list}. أخبرني بوضعك وسأقترح عليك أفضل نقطة بداية. ننصح بالبدء بـ **التدقيق الرقمي المجاني**.`,
    contact: (d: Data) => `يمكنك التواصل معنا عبر صفحة الاتصال، أو بالبريد الإلكتروني ${d.email}، أو بالهاتف/واتساب ${d.phone}. العنوان: ${d.address}.`,
    team: (n: number, names: string) => `يضم فريقنا ${n} أعضاء، منهم: ${names}.`,
    member: (m: PublicTeamMember) => `**${m.name}** — ${m.role}.`,
    careers: (d: Data) => `يمكنك التقديم عبر صفحة «Rejoindre»: الاسم، اللقب، البريد الإلكتروني، المجال، الخبرة والرسالة. السيرة الذاتية اختيارية بصيغة PDF (10 ميغابايت كحد أقصى). الموارد البشرية: ${d.rhEmail}.`,
    price: "يعتمد السعر على نطاق المشروع ومدى تعقيده. التدقيق الأولي مجاني: أخبرنا بوضعك وسنرسل لك تقديرا دقيقا.",
    fallback: (d: Data) => `لا أملك بعد معلومات كافية للإجابة بدقة. راسلنا عبر صفحة الاتصال أو على ${d.email}. الموقع متاح بالفرنسية والإنجليزية.`,
    cta: { contact: "تواصل معنا", services: "الخدمات", team: "الفريق", careers: "التقديم", audit: "تدقيق مجاني" },
  },
} as const;

const INTENTS = {
  es: {
    hello: /\b(hola|buenos|buenas)\b/,
    services: /\b(servicio|servicios|oferta|solucion|soluciones|que hacen)\b/,
    contact: /\b(contacto|correo|email|telefono|whatsapp|llamar|direccion)\b/,
    team: /\b(equipo|miembro|miembros|quienes|fundador)\b/,
    careers: /\b(candidatura|empleo|trabajo|postular|cv|curriculum|vacante)\b/,
    price: /\b(precio|costo|coste|presupuesto|cuanto|tarifa)\b/,
  },
  it: {
    hello: /\b(ciao|buongiorno|buonasera|salve)\b/,
    services: /\b(servizio|servizi|offerta|soluzione|soluzioni|cosa fate)\b/,
    contact: /\b(contatto|contatti|email|telefono|whatsapp|chiamare|indirizzo)\b/,
    team: /\b(squadra|team|membro|membri|chi siamo|fondatore)\b/,
    careers: /\b(candidatura|lavoro|carriera|cv|curriculum|posizione)\b/,
    price: /\b(prezzo|costo|preventivo|quanto|tariffa)\b/,
  },
  ar: {
    hello: /مرحبا|اهلا|أهلا|السلام/,
    services: /خدمة|الخدمات|خدمات|حلول/,
    contact: /تواصل|اتصال|بريد|ايميل|إيميل|واتساب|هاتف|عنوان/,
    team: /فريق|اعضاء|أعضاء|عضو|مؤسس/,
    careers: /توظيف|وظيفة|انضم|سيرة|عمل/,
    price: /سعر|تكلفة|ثمن|كم/,
  },
};

export function extraLanguageReply(lang: ExtraLanguage, raw: string, d: Data): ChatReply {
  const c = COPY[lang];
  const i = INTENTS[lang];
  const text = lang === "ar" ? raw : strip(raw);
  const contact = { label: c.cta.contact, href: "/contact" };

  // Un membre de l'équipe cité par son nom
  const words = strip(raw).split(" ");
  const member = d.team.find((m) => strip(m.name).split(" ").some((part) => part.length >= 4 && words.includes(part)));
  if (member) {
    return {
      reply: c.member(member),
      actions: [
        { label: c.cta.team, href: "/a-propos#equipe" },
        ...(member.linkedinUrl ? [{ label: "LinkedIn", href: member.linkedinUrl }] : []),
      ],
    };
  }
  if (i.careers.test(text)) return { reply: c.careers(d), actions: [{ label: c.cta.careers, href: "/rejoindre" }] };
  if (i.price.test(text)) return { reply: c.price, actions: [{ label: c.cta.audit, href: "/contact?service=audit-numerique" }] };
  if (i.contact.test(text)) {
    return {
      reply: c.contact(d),
      actions: [contact, ...(d.whatsapp ? [{ label: "WhatsApp", href: `https://wa.me/${d.whatsapp}` }] : [])],
    };
  }
  if (i.team.test(text)) {
    const names = d.team.slice(0, 3).map((m) => `${m.name} (${m.role})`).join(" ; ");
    return { reply: c.team(d.team.length, names), actions: [{ label: c.cta.team, href: "/a-propos#equipe" }] };
  }
  if (i.services.test(text)) {
    return { reply: c.services(d.services.map((s) => s.title).join(", ")), actions: [{ label: c.cta.services, href: "/services" }, contact] };
  }
  if (i.hello.test(text)) return { reply: c.hello, actions: [{ label: c.cta.services, href: "/services" }] };
  return { reply: c.fallback(d), actions: [contact] };
}
