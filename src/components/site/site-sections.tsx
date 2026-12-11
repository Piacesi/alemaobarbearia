import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Facebook, Instagram, MapPin, MessageCircle, Star } from "lucide-react";

import { fullAddress, type SiteContent } from "@/lib/site-content";

const pad = (value: number) => String(value).padStart(2, "0");

function Eyebrow({ children, tone = "ink" }: { children: string; tone?: "ink" | "paper" }) {
  return (
    <p
      className={`flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] ${
        tone === "paper" ? "text-background/70" : "text-muted-foreground"
      }`}
    >
      <span aria-hidden className="h-px w-8 bg-primary" />
      {children}
    </p>
  );
}

export function ServicesSection({ content }: { content: SiteContent }) {
  const { servicesSection: section, services } = content;
  if (services.length === 0) return null;

  return (
    <section id="servicos" className="bg-foreground text-background">
      <div className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
        <Eyebrow tone="paper">{section.eyebrow}</Eyebrow>
        <h2 className="mt-5 max-w-3xl font-display text-4xl font-black uppercase leading-[0.95] tracking-[-0.03em] sm:text-6xl lg:text-7xl">
          {section.title}
        </h2>

        <ul className="mt-12 border-t border-background/20 lg:mt-16">
          {services.map((service, index) => (
            <li
              key={`${service.name}-${index}`}
              className="group grid gap-x-8 gap-y-3 border-b border-background/20 py-7 transition-colors hover:border-primary sm:grid-cols-[3rem_minmax(0,1fr)_auto] lg:grid-cols-[4rem_minmax(0,1.1fr)_minmax(0,1fr)_auto] lg:items-baseline lg:py-9"
            >
              <span className="font-mono text-xs text-background/50">{pad(index + 1)}</span>
              <div className="min-w-0">
                <h3 className="font-display text-2xl font-black uppercase leading-none tracking-[-0.02em] transition-colors group-hover:text-primary sm:text-4xl">
                  {service.name}
                </h3>
                {service.tags.length > 0 && (
                  <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.16em] text-background/50">
                    {service.tags.join(" / ")}
                  </p>
                )}
              </div>
              <p className="max-w-md text-base font-light leading-relaxed text-background/70 sm:col-start-2 lg:col-start-3">
                {service.description}
              </p>
              <p className="font-display text-2xl font-black text-primary sm:col-start-3 sm:row-start-1 sm:text-3xl lg:col-start-4">
                {service.price}
              </p>
            </li>
          ))}
        </ul>

        {section.note && <p className="mt-8 text-sm font-light text-background/60">{section.note}</p>}
      </div>
    </section>
  );
}

export function AboutSection({ content }: { content: SiteContent }) {
  const { about } = content;

  return (
    <section id="sobre" className="bg-background">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:gap-20 lg:px-10 lg:py-28">
        <div>
          <Eyebrow>{about.eyebrow}</Eyebrow>
          <h2 className="mt-5 font-display text-4xl font-black uppercase leading-[0.95] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
            {about.title}
          </h2>
        </div>
        <div>
          <p className="text-xl font-light leading-relaxed text-foreground sm:text-2xl">{about.text}</p>
          <ol className="mt-10 border-t border-border">
            {about.highlights.map((item, index) => (
              <li
                key={`${item.title}-${index}`}
                className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 border-b border-border py-6"
              >
                <span className="font-mono text-xs text-primary">{pad(index + 1)}</span>
                <div className="min-w-0">
                  <h3 className="text-lg font-semibold">{item.title}</h3>
                  <p className="mt-1 font-light leading-relaxed text-muted-foreground">{item.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function ReviewsSection({ content }: { content: SiteContent }) {
  const { reviews } = content;

  return (
    <section id="avaliacoes" className="bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-[1440px] items-end gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-20 lg:px-10 lg:py-24">
        <div>
          <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-primary-foreground/80">
            <span aria-hidden className="h-px w-8 bg-foreground" />
            {reviews.eyebrow}
          </p>
          <p className="mt-4 font-display text-[7rem] font-black leading-[0.8] tracking-[-0.05em] text-foreground sm:text-[11rem] lg:text-[14rem]">
            {reviews.rating}
          </p>
        </div>
        <div className="pb-2">
          <div aria-hidden className="flex gap-1.5 text-foreground">
            {Array.from({ length: 5 }, (_, index) => (
              <Star key={index} className="size-6 fill-current" strokeWidth={0} />
            ))}
          </div>
          <p className="mt-4 font-mono text-xs uppercase tracking-[0.2em]">{reviews.count}</p>
          <p className="mt-5 max-w-2xl text-2xl font-medium leading-snug sm:text-3xl lg:text-4xl">
            {reviews.summary}
          </p>
        </div>
      </div>
    </section>
  );
}

export function ContactSection({ content, whatsappHref }: { content: SiteContent; whatsappHref: string }) {
  const { contactSection: section, contact, hours } = content;
  const address = fullAddress(contact);
  const mapQuery = encodeURIComponent(address);

  return (
    <section id="contato" className="bg-card">
      <div className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
        <Eyebrow>{section.eyebrow}</Eyebrow>
        <h2 className="mt-5 font-display text-5xl font-black uppercase leading-[0.9] tracking-[-0.03em] sm:text-7xl lg:text-8xl">
          {section.title}
        </h2>

        <div className="mt-12 grid gap-12 lg:mt-16 lg:grid-cols-2 lg:gap-20">
          <div>
            <dl className="border-t border-foreground/20">
              {hours.map((row, index) => (
                <div
                  key={`${row.days}-${index}`}
                  className="flex items-baseline justify-between gap-6 border-b border-foreground/20 py-5"
                >
                  <dt className="text-lg font-medium">{row.days}</dt>
                  <dd className="font-mono text-sm uppercase tracking-[0.12em] text-muted-foreground">
                    {row.time}
                  </dd>
                </div>
              ))}
            </dl>

            {address && (
              <p className="mt-10 grid grid-cols-[auto_minmax(0,1fr)] gap-3 text-lg">
                <MapPin aria-hidden className="mt-1 size-5 shrink-0 text-primary" />
                <span>
                  <span className="block font-medium">{contact.addressLine1}</span>
                  <span className="block font-light text-muted-foreground">{contact.addressLine2}</span>
                </span>
              </p>
            )}

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-12 items-center gap-3 rounded-full bg-foreground px-6 text-base font-medium text-background transition-colors hover:bg-primary hover:text-primary-foreground"
                >
                  <MessageCircle aria-hidden className="size-5" />
                  {section.whatsappLabel}
                </a>
              )}
              {contact.whatsapp && <span className="font-mono text-sm">{contact.whatsapp}</span>}
            </div>
          </div>

          {address && (
            <div className="min-h-80 overflow-hidden rounded-lg border border-foreground/20 bg-muted lg:min-h-[28rem]">
              <iframe
                title={`Mapa: ${address}`}
                src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full min-h-80 w-full border-0 grayscale lg:min-h-[28rem]"
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function SiteFooter({ content, whatsappHref }: { content: SiteContent; whatsappHref: string }) {
  const { brand, contact, footer } = content;
  const links = [
    { label: contact.instagramHandle || "Instagram", href: contact.instagramUrl, icon: Instagram },
    { label: "Facebook", href: contact.facebookUrl, icon: Facebook },
    { label: "WhatsApp", href: whatsappHref, icon: MessageCircle },
  ].filter((link) => link.href);

  return (
    <footer className="bg-foreground text-background">
      <div className="mx-auto max-w-[1440px] px-4 pb-10 pt-16 sm:px-6 lg:px-10 lg:pt-24">
        <p
          aria-hidden
          className="font-display text-[19vw] font-black uppercase leading-[0.8] tracking-[-0.05em] text-primary lg:text-[15rem]"
        >
          {brand.wordmark}
        </p>

        <div className="mt-12 flex flex-col gap-8 border-t border-background/20 pt-8 md:flex-row md:items-center md:justify-between">
          <ul className="flex flex-wrap gap-x-8 gap-y-3">
            {links.map(({ label, href, icon: Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-10 items-center gap-2 text-base transition-colors hover:text-primary"
                >
                  <Icon aria-hidden className="size-4" />
                  {label}
                  <ArrowUpRight aria-hidden className="size-4 text-primary" />
                </a>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-background/60">
            <span>{footer.note}</span>
            <Link to="/admin" className="underline-offset-4 hover:text-background hover:underline">
              Área do dono
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
