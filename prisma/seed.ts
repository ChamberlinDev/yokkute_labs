/**
 * Données initiales de Yokkute Labs.
 *
 *   pnpm db:seed            → compte admin, services, FAQ, équipe, partenaires (idempotent, n'écrase pas les contenus modifiés)
 *   pnpm db:seed:demo       → ajoute en plus messages et candidatures FICTIFS pour visualiser le design
 *                             (à ne jamais lancer en production)
 */
import "dotenv/config";
import { readFileSync } from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { CreateBucketCommand, HeadBucketCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const demo = process.argv.includes("--demo");

const SERVICE_CATEGORIES: Record<string, "STRATEGY" | "DIGITAL" | "DATA_AI"> = {
  "audit-numerique": "STRATEGY",
  "conseil-strategique": "STRATEGY",
  formation: "STRATEGY",
  "referencement-presence-digitale": "DIGITAL",
  "integration-numerique": "DIGITAL",
  "integration-ia": "DATA_AI",
  "big-data-business-intelligence": "DATA_AI",
};

const services = [
  {
    slug: "audit-numerique",
    icon: "clipboard-check",
    titleFr: "Audit numérique",
    titleEn: "Digital audit",
    badgeFr: "Point de départ recommandé",
    badgeEn: "Recommended starting point",
    descriptionFr:
      "Avant toute action, il faut savoir où on en est. Notre audit passe au crible vos outils, vos processus, votre présence en ligne et votre maturité data. Vous repartez avec un diagnostic clair et une feuille de route priorisée, sans langue de bois.",
    descriptionEn:
      "Before doing anything, you need to know where you stand. Our audit reviews your tools, processes, online presence and data maturity. You leave with a clear diagnosis and a prioritized roadmap, no fluff.",
    audienceFr: "Tout chef d'entreprise qui veut comprendre son niveau de maturité numérique avant d'investir.",
    audienceEn: "Any business leader who wants to understand their digital maturity before investing.",
    deliverablesFr: ["Rapport de diagnostic", "Feuille de route", "Session de restitution", "Plan 90 jours"],
    deliverablesEn: ["Diagnostic report", "Roadmap", "Debrief session", "90-day plan"],
  },
  {
    slug: "conseil-strategique",
    icon: "lightbulb",
    titleFr: "Conseil stratégique",
    titleEn: "Strategic consulting",
    badgeFr: "Vous avez un projet, pas encore de cap",
    badgeEn: "You have a project, but no direction yet",
    descriptionFr:
      "Vous avez une idée, une intuition ou un problème, mais vous ne savez pas par où commencer. Nos consultants vous aident à définir une stratégie numérique réaliste, adaptée à votre secteur et à vos ambitions.",
    descriptionEn:
      "You have an idea, an intuition or a problem, but you don't know where to start. Our consultants help define a realistic digital strategy aligned with your industry and ambitions.",
    audienceFr: "Dirigeants qui veulent aller vite, mais dans la bonne direction.",
    audienceEn: "Leaders who want to move fast, but in the right direction.",
    deliverablesFr: ["Analyse de marché", "Recommandations", "Roadmap numérique", "Aide à la décision"],
    deliverablesEn: ["Market analysis", "Recommendations", "Digital roadmap", "Decision support"],
  },
  {
    slug: "referencement-presence-digitale",
    icon: "globe",
    titleFr: "Référencement et présence digitale",
    titleEn: "Search visibility & digital presence",
    badgeFr: "Vous n'êtes pas assez visible en ligne",
    badgeEn: "You are not visible enough online",
    descriptionFr:
      "Vos clients vous cherchent en ligne, mais ils ne vous trouvent pas. Nous construisons ou renforçons votre présence : site vitrine, SEO, réseaux sociaux, Google Business Profile, réputation.",
    descriptionEn:
      "Your customers search for you online, but they don't find you. We build or strengthen your presence: website, SEO, social media, Google Business Profile and reputation.",
    audienceFr: "PME et commerçants qui veulent attirer des clients en ligne sans tout miser sur la publicité payante.",
    audienceEn: "SMEs and merchants who want to attract customers online without relying entirely on paid ads.",
    deliverablesFr: ["Audit de visibilité", "Création / refonte", "Stratégie SEO", "Rapport mensuel"],
    deliverablesEn: ["Visibility audit", "Creation / redesign", "SEO strategy", "Monthly report"],
  },
  {
    slug: "integration-numerique",
    icon: "workflow",
    titleFr: "Intégration numérique",
    titleEn: "Digital integration",
    badgeFr: "Vos opérations sont encore manuelles",
    badgeEn: "Your operations are still manual",
    descriptionFr:
      "Excel partout, du papier encore partout, des outils qui ne se parlent pas… Nous intégrons des solutions adaptées à votre métier (ERP, CRM, outils collaboratifs) pour que vos équipes travaillent mieux et plus vite.",
    descriptionEn:
      "Excel everywhere, paper still around, tools that don't talk to each other… We integrate solutions tailored to your business (ERP, CRM, collaboration tools) so your teams work better and faster.",
    audienceFr: "Entreprises en croissance qui perdent du temps sur des tâches répétitives.",
    audienceEn: "Growing companies losing time on repetitive tasks.",
    deliverablesFr: ["Cartographie des processus", "Déploiement des outils", "Migration des données", "Support post-déploiement"],
    deliverablesEn: ["Process mapping", "Tool deployment", "Data migration", "Post-deployment support"],
  },
  {
    slug: "integration-ia",
    icon: "bot",
    titleFr: "Intégration IA",
    titleEn: "AI integration",
    badgeFr: "Vous voulez automatiser et aller plus loin",
    badgeEn: "You want to automate and go further",
    descriptionFr:
      "Nous intégrons des solutions d'intelligence artificielle concrètes dans vos flux : automatisation, chatbots métier, analyse prédictive, traitement de documents. Pas de l'IA pour faire beau : de l'IA qui fait gagner du temps et de l'argent.",
    descriptionEn:
      "We integrate practical AI solutions into your workflows: automation, business chatbots, predictive analysis, document processing. Not AI for show: AI that saves time and money.",
    audienceFr: "Structures qui ont digitalisé leurs bases et veulent franchir le cap de l'automatisation intelligente.",
    audienceEn: "Organizations that have digitized their basics and want to move into smart automation.",
    deliverablesFr: ["Audit IA", "Cadrage des cas d'usage", "Développement", "Pilote et mesure"],
    deliverablesEn: ["AI audit", "Use-case scoping", "Development", "Pilot & measurement"],
  },
  {
    slug: "formation",
    icon: "graduation-cap",
    titleFr: "Formation",
    titleEn: "Training",
    badgeFr: "Vos équipes ont besoin de monter en compétences",
    badgeEn: "Your teams need to level up",
    descriptionFr:
      "Les meilleurs outils ne servent à rien si personne ne sait les utiliser. Formations pratiques, sur-mesure, ancrées dans votre réalité, du numérique de base à l'IA avancée. L'objectif : rendre vos collaborateurs autonomes.",
    descriptionEn:
      "The best tools are useless if no one knows how to use them. Practical, tailored training rooted in your reality, from digital basics to advanced AI. The goal: autonomous teams.",
    audienceFr: "Managers et équipes opérationnelles qui ont besoin d'une montée en compétences rapide.",
    audienceEn: "Managers and operational teams who need fast skills development.",
    deliverablesFr: ["Bilan de compétences", "Programme sur-mesure", "Présentiel / distanciel", "Certification"],
    deliverablesEn: ["Skills assessment", "Tailored program", "On-site / remote", "Certification"],
  },
  {
    slug: "big-data-business-intelligence",
    icon: "chart-column",
    titleFr: "Big Data et Business Intelligence",
    titleEn: "Big Data & Business Intelligence",
    badgeFr: "Vous avez des données, mais vous ne les exploitez pas",
    badgeEn: "You have data, but you don't use it",
    descriptionFr:
      "Votre entreprise génère des données chaque jour (ventes, clients, opérations, finances), mais elles dorment dans des tableurs ou des systèmes disparates. Nous mettons en place des pipelines et des tableaux de bord pour transformer vos données brutes en décisions éclairées, prises en temps réel.",
    descriptionEn:
      "Your company generates data every day (sales, customers, operations, finance) but it sleeps in spreadsheets or disconnected systems. We build pipelines and dashboards that turn raw data into informed, real-time decisions.",
    audienceFr: "Décideurs qui veulent piloter leur activité avec des données fiables plutôt qu'à l'instinct.",
    audienceEn: "Decision-makers who want to run their business on reliable data rather than instinct.",
    deliverablesFr: ["Audit data", "Architecture data", "Tableaux de bord", "Formation KPI", "Maintenance"],
    deliverablesEn: ["Data audit", "Data architecture", "Dashboards", "KPI training", "Maintenance"],
  },
];

const faqs = [
  {
    questionFr: "Quels types de projets prenez-vous en charge ?",
    questionEn: "What types of projects do you handle?",
    answerFr:
      "Nous accompagnons les entreprises et les porteurs de projets sur l'audit numérique, le conseil stratégique, la présence digitale, l'intégration d'outils (ERP, CRM), l'intelligence artificielle, la formation et la Business Intelligence. Nous réalisons aussi des sites web et des applications sur mesure.",
    answerEn:
      "We support companies and project owners with digital audits, strategic consulting, digital presence, tool integration (ERP, CRM), artificial intelligence, training and Business Intelligence. We also build custom websites and applications.",
  },
  {
    questionFr: "Comment se déroule l'audit gratuit ?",
    questionEn: "How does the free audit work?",
    answerFr:
      "Un premier échange de 30 minutes nous permet de comprendre votre activité, vos outils et vos priorités. Nous vous restituons ensuite les leviers les plus impactants et les prochaines étapes possibles, sans engagement de votre part.",
    answerEn:
      "A first 30-minute conversation lets us understand your business, tools and priorities. We then share the highest-impact levers and possible next steps, with no commitment on your side.",
  },
  {
    questionFr: "Quel est le délai moyen pour réaliser un projet ?",
    questionEn: "What is the average timeline for a project?",
    answerFr:
      "Le délai varie selon la complexité du projet. Un site vitrine peut être livré en 2 à 4 semaines, tandis qu'une application métier sur mesure peut nécessiter plusieurs mois. Nous établissons un planning détaillé dès la phase de cadrage.",
    answerEn:
      "It depends on the complexity. A showcase website can be delivered in 2 to 4 weeks, while a custom business application may take several months. We define a detailed schedule during scoping.",
  },
  {
    questionFr: "Comment se déroule une première prise de contact ?",
    questionEn: "How does a first contact happen?",
    answerFr:
      "Il vous suffit de remplir notre formulaire de contact ou de nous écrire sur WhatsApp. Nous vous recontactons sous 24 heures ouvrées pour un premier échange afin de comprendre vos besoins et de définir ensemble les grandes lignes du projet.",
    answerEn:
      "Simply fill out our contact form or message us on WhatsApp. We get back to you within 24 business hours for a first conversation to understand your needs and outline the project together.",
  },
  {
    questionFr: "Proposez-vous un suivi après la livraison du projet ?",
    questionEn: "Do you provide support after delivery?",
    answerFr:
      "Oui. Nous proposons des contrats de maintenance et d'évolution pour assurer la pérennité de vos solutions. Nous restons disponibles pour toute correction, mise à jour ou ajout de fonctionnalité après la livraison.",
    answerEn:
      "Yes. We offer maintenance and evolution agreements to keep your solutions reliable over time, and stay available for fixes, updates and new features after launch.",
  },
  {
    questionFr: "Comment protégez-vous mes données personnelles ?",
    questionEn: "How do you protect my personal data?",
    answerFr:
      "La protection de vos données est une priorité. Consultez notre politique de confidentialité pour en savoir plus sur la collecte, l'utilisation et la durée de conservation de vos informations.",
    answerEn:
      "Protecting your data is a priority. See our privacy policy to learn how we collect, use and retain your information.",
  },
  {
    questionFr: "Puis-je rejoindre l'équipe Yokkute Labs ?",
    questionEn: "Can I join the Yokkute Labs team?",
    answerFr:
      "Oui ! Nous sommes toujours à la recherche de talents passionnés. Consultez notre page Carrières pour envoyer votre candidature.",
    answerEn: "Yes! We are always looking for passionate talent. Visit our Careers page to submit your application.",
  },
];

/** Équipe réelle, dans l'ordre et avec les rôles du site en ligne (yokkutelabs.com/fr/a-propos). */
const team = [
  {
    slug: "franck-arthur-mantsouaka",
    name: "Franck Arthur MANTSOUAKA",
    roleFr: "Co-Founder | Manager, Product Architect",
    roleEn: "Co-Founder | Manager, Product Architect",
    linkedinUrl: "https://linkedin.com/in/arthur-mantsouaka",
  },
  {
    slug: "konan-jean-michel",
    name: "Konan Jean-Michel",
    roleFr: "Co-Founder | Responsable de l'infrastructure et des opérations",
    roleEn: "Co-Founder | Head of Infrastructure and Operations",
    linkedinUrl: "https://linkedin.com/in/nabikonan",
  },
  {
    slug: "guy-roland-mombo",
    name: "Guy Roland MOMBO",
    roleFr: "Co-Founder | CTO",
    roleEn: "Co-Founder | CTO",
    linkedinUrl: "https://www.linkedin.com/in/guy-roland-mombo-ndinga-39324238a",
  },
  {
    slug: "jean-de-la-croix-mikemy",
    name: "Jean De La Croix MIKEMY",
    roleFr: "Développeur Fullstack | Data Analyst",
    roleEn: "Fullstack Developer | Data Analyst",
    linkedinUrl: "https://www.linkedin.com/in/jean-de-la-croix-mikemy",
  },
  {
    slug: "simone-audou",
    name: "Simone AUDOU",
    roleFr: "BI Analyst | Développeur",
    roleEn: "BI Analyst | Developer",
    linkedinUrl: "https://www.linkedin.com/in/audou-simone-26717a339/",
  },
  {
    slug: "yann-chamberlin",
    name: "Yann Chamberlin",
    roleFr: "Développeur web | IOT Arduino",
    roleEn: "Web Developer | IoT Arduino",
    linkedinUrl: "https://linkedin.com/in/yann-chamberlin-2974a8278",
  },
];

const s3 = new S3Client({
  endpoint: process.env.S3_ENDPOINT,
  region: process.env.S3_REGION ?? "us-east-1",
  forcePathStyle: true,
  credentials: { accessKeyId: process.env.S3_ACCESS_KEY ?? "", secretAccessKey: process.env.S3_SECRET_KEY ?? "" },
});
const bucket = process.env.S3_BUCKET_PUBLIC ?? "yokkute-public";

async function seedTeam() {
  await s3.send(new HeadBucketCommand({ Bucket: bucket })).catch(() => s3.send(new CreateBucketCommand({ Bucket: bucket })));
  let created = 0;
  for (const [index, { slug, ...member }] of team.entries()) {
    const id = `team-${slug}`;
    // Ne jamais écraser une fiche modifiée depuis l'admin.
    if (await db.teamMember.findUnique({ where: { id } })) continue;
    const imageKey = `team/${slug}.jpg`;
    await s3.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: imageKey,
        Body: readFileSync(path.join(process.cwd(), "prisma/team", `${slug}.jpg`)),
        ContentType: "image/jpeg",
      }),
    );
    await db.teamMember.create({ data: { id, ...member, imageKey, position: index + 1 } });
    created++;
  }
  console.log(`✓ équipe : ${team.length} membres (${created} créés)`);
}

/** Partenaires et références clients réels. */
const partners = [
  {
    slug: "medical-pro-distribution",
    name: "Medical Pro Distribution",
    kind: "CLIENT" as const,
    websiteUrl: "https://medicalpro.sn",
    logo: "medical-pro-distribution.svg",
    isFeatured: true,
    descriptionFr:
      "Distributeur de matériel médical et paramédical au Sénégal. Nous avons conçu et développé leur site e-commerce.",
    descriptionEn: "Medical and paramedical equipment distributor in Senegal. We designed and built their e-commerce website.",
  },
];

async function seedPartners() {
  let created = 0;
  for (const [index, { slug, logo, ...partner }] of partners.entries()) {
    const id = `partner-${slug}`;
    // Ne jamais écraser une fiche modifiée depuis l'admin.
    if (await db.partner.findUnique({ where: { id } })) continue;
    const logoKey = `partners/${logo}`;
    await s3.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: logoKey,
        Body: readFileSync(path.join(process.cwd(), "prisma/partners", logo)),
        ContentType: logo.endsWith(".svg") ? "image/svg+xml" : "image/png",
      }),
    );
    await db.partner.create({ data: { id, ...partner, logoKey, position: index + 1 } });
    created++;
  }
  console.log(`✓ partenaires : ${partners.length} (${created} créés)`);
}

async function seedAdmin() {
  const email = (process.env.ADMIN_SEED_EMAIL ?? "").trim().toLowerCase();
  const password = process.env.ADMIN_SEED_PASSWORD ?? "";
  if (!email || !password) {
    console.warn("⚠  ADMIN_SEED_EMAIL / ADMIN_SEED_PASSWORD absents : aucun compte admin créé.");
    return;
  }
  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`✓ Admin déjà présent : ${email}`);
    return;
  }
  await db.user.create({
    data: {
      email,
      name: process.env.ADMIN_SEED_NAME ?? "Administrateur",
      role: "OWNER",
      passwordHash: await bcrypt.hash(password, 12),
      passwordChangedAt: new Date(),
      // Hors poste de développement local, le mot de passe initial doit être changé à la première connexion.
      forcePasswordReset: process.env.NODE_ENV === "production" || !/\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(process.env.APP_URL ?? ""),
    },
  });
  console.log(`✓ Admin créé : ${email}`);
}

async function seedContent() {
  for (const [index, service] of services.entries()) {
    await db.service.upsert({
      where: { slug: service.slug },
      update: {},
      create: { ...service, category: SERVICE_CATEGORIES[service.slug] ?? "STRATEGY", position: index + 1 },
    });
  }
  console.log(`✓ ${services.length} services`);

  if ((await db.faq.count()) === 0) {
    await db.faq.createMany({ data: faqs.map((f, i) => ({ ...f, position: i + 1 })) });
    console.log(`✓ ${faqs.length} questions FAQ`);
  }
}

async function seedDemo() {
  // Demandes fictives pour visualiser le tableau de bord et les listes de l'admin.
  if ((await db.contactMessage.count()) === 0) {
    const ago = (days: number) => new Date(Date.now() - days * 86_400_000);
    await db.contactMessage.createMany({
      data: [
        { firstName: "Awa", lastName: "Démo", email: "awa@exemple.sn", company: "Boutique Démo", need: "audit", message: "Message fictif : nous voulons faire un état des lieux de nos outils avant de choisir un ERP.", createdAt: ago(0.1) },
        { firstName: "Moussa", lastName: "Démo", email: "moussa@exemple.sn", company: "Cabinet Démo", need: "ia", status: "IN_PROGRESS", message: "Message fictif : nous aimerions automatiser le traitement de nos factures fournisseurs.", createdAt: ago(3) },
        { firstName: "Fatou", lastName: "Démo", email: "fatou@exemple.sn", need: "formation", status: "DONE", message: "Message fictif : formation Power BI pour une équipe de 8 personnes à Dakar.", createdAt: ago(12) },
        { firstName: "John", lastName: "Demo", email: "john@example.com", company: "Demo Ltd", need: "partenariat", locale: "en", message: "Fictitious message: we would like to discuss a training partnership.", createdAt: ago(20) },
      ],
    });
    await db.candidature.createMany({
      data: [
        { firstName: "Ibrahima", lastName: "Démo", email: "ibrahima@exemple.sn", domain: "dev", experience: "confirme", message: "Candidature fictive : développeur full-stack.", createdAt: ago(1) },
        { firstName: "Aminata", lastName: "Démo", email: "aminata@exemple.sn", domain: "data", experience: "junior", status: "SHORTLISTED", message: "Candidature fictive : profil data / BI.", createdAt: ago(9) },
      ],
    });
    console.log("✓ messages et candidatures (démo)");
  }
}

async function main() {
  await seedAdmin();
  await seedContent();
  await seedTeam();
  await seedPartners();
  if (demo) await seedDemo();
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
