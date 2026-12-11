import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import portraitAsset from "@/assets/barbeiro.webp.asset.json";
import {
  AboutSection,
  ContactSection,
  ReviewsSection,
  ServicesSection,
  SiteFooter,
} from "@/components/site/site-sections";
import Elias, { type EliasBook } from "@/components/ui/elias-author-hero";
import { whatsappLink, type SiteService } from "@/lib/site-content";
import { siteContentQuery } from "@/lib/site-queries";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteContentQuery),
  head: ({ loaderData }) => {
    const title = loaderData?.seo.title || "Salão do Alemão — Barbearia em Jacareí";
    const description =
      loaderData?.seo.description || "Barbearia no Parque Santo Antônio, em Jacareí/SP.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: Index,
});

// The opening scene shows each service as a small hardcover: these are the cover papers it cycles through.
const COVERS: Array<Pick<EliasBook, "art" | "colors">> = [
  { art: "sunrise", colors: { cover: "#f8dccb", type: "#171412", spine: "#ff9f80" } },
  { art: "lamp", colors: { cover: "#d3e3d2", type: "#171412", spine: "#8fb59a" } },
  { art: "path", colors: { cover: "#e2daf0", type: "#171412", spine: "#b4a6d8" } },
  { art: "days", colors: { cover: "#d3e6f1", type: "#171412", spine: "#a3c8de" } },
];

// A long word is broken with a hyphen before a consonant near its middle, as on a hand-set cover
function hyphenate(word: string): string[] {
  if (word.length <= 7) return [word];
  const isVowel = (letter: string | undefined) => !!letter && /[aeiouáàâãéêíóôõúü]/i.test(letter);
  const cut = [5, 4, 6].find((at) => !isVowel(word[at]) && isVowel(word[at + 1])) ?? 5;
  return [`${word.slice(0, cut)}-`, ...hyphenate(word.slice(cut))];
}

// Breaks a service name into short cover lines, the way a title is set by hand on a book cover
function coverLines(name: string): string[] {
  const result: string[] = [];
  for (const word of name.split(/\s+/).filter(Boolean).flatMap(hyphenate)) {
    const last = result[result.length - 1];
    if (last !== undefined && !last.endsWith("-") && `${last} ${word}`.length <= 7) {
      result[result.length - 1] = `${last} ${word}`;
    } else result.push(word);
  }
  return [...new Set(result)].slice(0, 4);
}

function toBook(service: SiteService, index: number): EliasBook {
  const cover = COVERS[index % COVERS.length] ?? COVERS[0]!;
  return {
    ...cover,
    label: service.name,
    title: service.name,
    coverLines: coverLines(service.name),
    topics: service.tags,
    chapter: service.price,
    chapterTitle: service.name,
    text: service.description,
  };
}

function Index() {
  const { data: content } = useSuspenseQuery(siteContentQuery);
  const { brand, hero, contact, letter } = content;
  const whatsappHref = whatsappLink(contact.whatsapp, contact.whatsappMessage);

  const socialLinks = [
    { label: "Instagram", href: contact.instagramUrl },
    { label: "Facebook", href: contact.facebookUrl },
    { label: "WhatsApp", href: whatsappHref },
  ].filter((link) => link.href);

  return (
    <>
      <Elias
        brand={{ name: brand.wordmark, href: "#top" }}
        navLinks={{
          left: [
            { label: "Início", href: "#top", active: true },
            { label: "Serviços", href: "#servicos" },
          ],
          right: [
            { label: "Sobre", href: "#sobre" },
            { label: "Contato", href: "#contato" },
          ],
        }}
        {...(whatsappHref && hero.ctaLabel ? { navCta: { label: hero.ctaLabel, href: whatsappHref } } : {})}
        navStatus={{ label: hero.statusLabel, detail: hero.statusDetail }}
        name={{ first: brand.first, last: brand.last }}
        intro={{ roles: hero.roles, headline: hero.headline, description: hero.description }}
        portrait={{
          src: hero.portraitUrl || portraitAsset.url,
          alt: hero.portraitAlt,
          width: 885,
          height: 1100,
        }}
        books={content.services.map(toBook)}
        bookCard={{
          href: "#servicos",
          open: "Abrir",
          close: "Fechar e mostrar o próximo serviço:",
          folio: "1",
        }}
        {...(letter.messages.length > 0 ? { letter } : {})}
        socialLinks={socialLinks}
        motion={{ cursor: { readLabel: "Abrir" } }}
      />
      <main>
        <ServicesSection content={content} />
        <AboutSection content={content} />
        <ReviewsSection content={content} />
        <ContactSection content={content} whatsappHref={whatsappHref} />
      </main>
      <SiteFooter content={content} whatsappHref={whatsappHref} />
    </>
  );
}
