import { z } from "zod";

// Everything the owner can edit lives in one document. Each field has a default, so a missing or
// partial document still renders the full site.
const text = (fallback: string, max = 300) => z.string().max(max).default(fallback);
const lines = (fallback: string[], maxItems = 12, max = 240) =>
  z.array(z.string().max(max)).max(maxItems).default(fallback);

const serviceSchema = z.object({
  name: text("", 40),
  price: text("", 40),
  description: text("", 400),
  tags: lines([], 4, 24),
  popular: z.boolean().default(false),
});

// One entry per weekday, Sunday first: whether the barber works that day and between which hours
const workDaySchema = z.object({
  on: z.boolean().default(false),
  start: text("10:00", 5),
  end: text("19:00", 5),
});
const DEFAULT_WEEK = [
  { on: false, start: "10:00", end: "19:00" },
  { on: false, start: "10:00", end: "19:00" },
  { on: true, start: "10:00", end: "19:00" },
  { on: true, start: "10:00", end: "19:00" },
  { on: true, start: "10:00", end: "19:00" },
  { on: true, start: "10:00", end: "19:00" },
  { on: true, start: "09:00", end: "17:00" },
];
const barberSchema = z.object({
  id: text("", 40),
  name: text("", 40),
  role: text("", 60),
  photoUrl: text("", 300),
  week: z.array(workDaySchema).length(7).default(DEFAULT_WEEK),
  /** Days off, as YYYY-MM-DD */
  daysOff: lines([], 60, 10),
});

const highlightSchema = z.object({ title: text("", 80), text: text("", 300) });
const hoursSchema = z.object({ days: text("", 60), time: text("", 60) });

export const siteContentSchema = z.object({
  seo: z
    .object({
      title: text("Salão do Alemão — Barbearia em Jacareí", 80),
      description: text(
        "Barbearia no Parque Santo Antônio, em Jacareí/SP. Corte, barba e corte infantil com atendimento profissional e preço justo.",
        200,
      ),
    })
    .prefault({}),
  brand: z
    .object({
      wordmark: text("Alemão", 20),
      first: text("Salão", 14),
      last: text("do Alemão", 18),
    })
    .prefault({}),
  hero: z
    .object({
      roles: lines(["Barbearia", "Corte", "Barba"], 4, 24),
      headline: lines(["Corte no capricho,", "atendimento de", "primeira."], 4, 40),
      description: text(
        "Barbearia de bairro no Parque Santo Antônio, em Jacareí. Atendimento profissional, paciência com as crianças e preço justo.",
        260,
      ),
      statusLabel: text("Ter a sex", 24),
      statusDetail: text("10h às 19h", 24),
      ctaLabel: text("Agendar", 20),
      portraitUrl: text("", 300),
      portraitAlt: text("Barbeiro do Salão do Alemão, de avental, com a tesoura na mão", 160),
    })
    .prefault({}),
  servicesSection: z
    .object({
      eyebrow: text("Serviços", 40),
      title: text("O que a gente faz", 80),
      note: text("Valores a partir de. Confirme pelo WhatsApp na hora de agendar.", 200),
      buttonLabel: text("Agendar", 24),
      popularLabel: text("Mais pedido", 24),
    })
    .prefault({}),
  services: z
    .array(serviceSchema)
    .max(12)
    .default([
      {
        name: "Corte masculino",
        price: "R$ 35",
        description:
          "Tesoura, máquina ou os dois. A gente conversa antes, corta com calma e finaliza do jeito que você usa no dia a dia.",
        tags: ["Tesoura", "Máquina"],
        popular: false,
      },
      {
        name: "Barba",
        price: "R$ 25",
        description:
          "Desenho, alinhamento e acabamento na navalha, com toalha quente para amaciar o pelo e a pele.",
        tags: ["Navalha", "Toalha quente"],
        popular: false,
      },
      {
        name: "Corte infantil",
        price: "R$ 30",
        description:
          "Paciência do começo ao fim. A criança senta sem medo, corta no tempo dela e sai da cadeira sorrindo.",
        tags: ["Crianças", "Sem pressa"],
        popular: false,
      },
      {
        name: "Corte e barba",
        price: "R$ 55",
        description:
          "O serviço completo em uma visita só: cabelo e barba alinhados, prontos para a semana inteira.",
        tags: ["Completo", "Combo"],
        popular: true,
      },
    ]),
  booking: z
    .object({
      enabled: z.boolean().default(true),
      eyebrow: text("Agendamento", 40),
      title: text("Marque seu horário", 60),
      confirmLabel: text("Confirmar horário", 30),
      successTitle: text("Horário marcado!", 60),
      successText: text("Te esperamos no salão. Se precisar desmarcar, avise pelo WhatsApp.", 200),
      slotMinutes: z.number().int().min(10).max(180).default(30),
      daysAhead: z.number().int().min(1).max(90).default(30),
    })
    .prefault({}),
  team: z
    .object({
      eyebrow: text("Equipe", 40),
      title: text("Escolha quem cuida do seu corte", 80),
      buttonLabel: text("Ver horários", 24),
    })
    .prefault({}),
  barbers: z
    .array(barberSchema)
    .max(8)
    .default([
      { id: "alemao", name: "Alemão", role: "Barbeiro e dono", photoUrl: "", week: DEFAULT_WEEK, daysOff: [] },
      { id: "juninho", name: "Juninho", role: "Barbeiro", photoUrl: "", week: DEFAULT_WEEK, daysOff: [] },
    ]),
  sounds: z.object({ enabled: z.boolean().default(true) }).prefault({}),
  letter: z
    .object({
      eyebrow: text("Recado do Alemão", 40),
      greeting: text("Caro cliente,", 40),
      stamp: text("Palavra dada", 24),
      postmark: text("Jacareí", 16),
      seal: text("A", 2),
      sealing: text("Compromisso selado", 40),
      counter: text("Recado", 16),
      messages: lines(
        [
          "Aqui você é atendido com calma, do jeito que pediu.",
          "Criança corta o cabelo sem medo e sai sorrindo.",
          "O preço é justo e não tem surpresa na hora de pagar.",
          "Você sai da cadeira melhor do que entrou.",
        ],
        8,
        90,
      ),
    })
    .prefault({}),
  about: z
    .object({
      eyebrow: text("A barbearia", 40),
      title: text("Barbearia de bairro, do jeito que tem que ser.", 120),
      text: text(
        "O Salão do Alemão fica no Parque Santo Antônio, em Jacareí. É lugar de corte bem feito, conversa boa e cadeira sempre pronta para o pai e para o filho.",
        600,
      ),
      highlights: z
        .array(highlightSchema)
        .max(6)
        .default([
          {
            title: "Atendimento profissional",
            text: "Cada corte é feito com atenção, sem correria e sem empurrar serviço.",
          },
          {
            title: "Cuidado com as crianças",
            text: "Os pequenos são atendidos com paciência, no tempo deles.",
          },
          {
            title: "Preço bom",
            text: "Valor justo pelo trabalho, combinado antes de começar.",
          },
        ]),
    })
    .prefault({}),
  reviews: z
    .object({
      eyebrow: text("Avaliações", 40),
      rating: text("5,0", 6),
      count: text("28 avaliações", 40),
      summary: text(
        "Os clientes elogiam o atendimento profissional, o cuidado com as crianças e os preços bons.",
        300,
      ),
    })
    .prefault({}),
  contactSection: z
    .object({
      eyebrow: text("Onde e quando", 40),
      title: text("Passa lá.", 80),
      whatsappLabel: text("Agendar pelo WhatsApp", 40),
    })
    .prefault({}),
  hours: z
    .array(hoursSchema)
    .max(8)
    .default([
      { days: "Terça a sexta", time: "10h às 19h" },
      { days: "Sábado", time: "9h às 17h" },
      { days: "Domingo e segunda", time: "Fechado" },
    ]),
  contact: z
    .object({
      addressLine1: text("Rua dos Ibiscos, 335", 120),
      addressLine2: text("Parque Santo Antônio, Jacareí/SP · CEP 12309-410", 160),
      whatsapp: text("(12) 98844-9046", 24),
      whatsappMessage: text("Olá! Quero agendar um horário no Salão do Alemão.", 200),
      instagramHandle: text("@salaodoalemao_barbearia", 60),
      instagramUrl: text("https://www.instagram.com/salaodoalemao_barbearia", 200),
      facebookUrl: text("https://facebook.com/158589894814287", 200),
    })
    .prefault({}),
  footer: z
    .object({
      note: text("Salão do Alemão – Barbearia. Jacareí/SP.", 160),
    })
    .prefault({}),
});

export type SiteContent = z.infer<typeof siteContentSchema>;
export type SiteService = SiteContent["services"][number];
export type SiteBarber = SiteContent["barbers"][number];
export const newBarberWeek = () => DEFAULT_WEEK.map((day) => ({ ...day }));

export const defaultSiteContent: SiteContent = siteContentSchema.parse({});

/** Reads a stored document, falling back to the defaults when it is missing or malformed. */
export function parseSiteContent(raw: unknown): SiteContent {
  const result = siteContentSchema.safeParse(raw ?? {});
  return result.success ? result.data : defaultSiteContent;
}

const clean = (items: string[]) => items.map((item) => item.trim()).filter(Boolean);

/** Drops the empty lines and stray spaces left behind by editing lists as text. */
export function tidySiteContent(content: SiteContent): SiteContent {
  return {
    ...content,
    hero: { ...content.hero, roles: clean(content.hero.roles), headline: clean(content.hero.headline) },
    services: content.services
      .filter((service) => service.name.trim())
      .map((service) => ({ ...service, tags: [...new Set(clean(service.tags))] })),
    barbers: content.barbers
      .filter((barber) => barber.name.trim())
      .map((barber, index, all) => {
        // Every barber keeps a unique id: bookings point at it
        const taken = all.slice(0, index).some((other) => other.id === barber.id);
        const id = barber.id && !taken ? barber.id : crypto.randomUUID().slice(0, 8);
        return { ...barber, id, daysOff: [...new Set(clean(barber.daysOff))].sort() };
      }),
    letter: { ...content.letter, messages: clean(content.letter.messages) },
    about: {
      ...content.about,
      highlights: content.about.highlights.filter((item) => item.title.trim() || item.text.trim()),
    },
    hours: content.hours.filter((row) => row.days.trim() || row.time.trim()),
  };
}

/** A wa.me link for a Brazilian number typed in any format, or an empty string without a number. */
export function whatsappLink(phone: string, message: string): string {
  let digits = phone.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length <= 11) digits = `55${digits}`;
  const query = message.trim() ? `?text=${encodeURIComponent(message.trim())}` : "";
  return `https://wa.me/${digits}${query}`;
}

export const fullAddress = (contact: SiteContent["contact"]) =>
  [contact.addressLine1, contact.addressLine2].map((part) => part.trim()).filter(Boolean).join(", ");
