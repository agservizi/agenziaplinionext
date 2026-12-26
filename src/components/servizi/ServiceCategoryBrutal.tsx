/**
 * Callers: /servizi/{pagamenti|telefonia|energia|logistica|digitali|web-agency}/page.tsx
 * API: none. Schema: CategoryServiceLink { title, description, href }.
 * User: "tutte le sotto pagine dei /servizi devono essere ridisegnate, sono troppo semplici e ai slop"
 */
import type { ReactNode } from "react";
import Link from "next/link";
import type { BrutalCta } from "@/components/servizi/ServiceDetailBrutal";

export type CategoryServiceLink = {
  title: string;
  description: string;
  href: string;
};

export type ServiceCategoryBrutalProps = {
  eyebrow: string;
  title: string;
  description: string;
  primaryCta: BrutalCta;
  secondaryCta?: BrutalCta;
  items: CategoryServiceLink[];
  verb?: string;
  steps?: Array<{ title: string; text: string }>;
  children?: ReactNode;
};

function ArrowIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" aria-hidden>
      <path
        d="M4.5 10h11M10.5 5l5 5-5 5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

export default function ServiceCategoryBrutal({
  eyebrow,
  title,
  description,
  primaryCta,
  secondaryCta = { label: "Tutti i servizi", href: "/servizi" },
  items,
  verb = "Scegli il servizio. Entra nella scheda.",
  steps,
  children,
}: ServiceCategoryBrutalProps) {
  return (
    <div className="bg-[var(--paper)] text-[var(--ink)]">
      <section className="grid min-h-[min(78dvh,720px)] border-b border-[var(--ink)]/10 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="flex flex-col justify-end px-6 pb-14 pt-32 sm:px-10 md:px-12 md:pb-20 lg:border-r lg:border-[var(--ink)]/10">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--ink)]/65">
            {eyebrow}
          </p>
          <h1 className="display-type mt-3 text-[clamp(2.5rem,7vw,5rem)] text-[var(--ink)]">
            {title}
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-[var(--ink)]/65 sm:text-lg">
            {description}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={primaryCta.href}
              className="brutal-cta-ink inline-flex items-center gap-3 bg-[var(--ink)] px-7 py-4 text-xs font-bold uppercase tracking-[0.18em] transition-colors hover:bg-[#5E0ED7]"
            >
              {primaryCta.label}
              <ArrowIcon />
            </Link>
            <Link
              href={secondaryCta.href}
              className="inline-flex items-center border border-[var(--ink)]/20 px-7 py-4 text-xs font-bold uppercase tracking-[0.18em] text-[var(--ink)] transition-colors hover:border-[#5E0ED7] hover:text-[#5E0ED7]"
            >
              {secondaryCta.label}
            </Link>
          </div>
        </div>

        <aside className="flex flex-col justify-end bg-[var(--ink)] p-6 text-white sm:p-10 md:p-12 lg:pt-36">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/35">Catalogo</p>
          <p className="display-type mt-4 text-[clamp(3rem,8vw,5rem)] leading-none text-white">
            {String(items.length).padStart(2, "0")}
          </p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/55">{verb}</p>
          <div className="mt-8 h-px w-14 bg-[#5E0ED7]" />
          <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.22em] text-[#22d3ee]/70">
            Castellammare di Stabia
          </p>
        </aside>
      </section>

      {children}

      <section className="border-b border-[var(--ink)]/10">
        <div className="mx-auto max-w-[1400px] px-6 py-10 sm:px-10">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--ink)]/65">
            Scegli e apri
          </p>
          <h2 className="display-type mt-4 text-[clamp(1.75rem,4vw,3rem)]">Servizi disponibili</h2>
        </div>
        <ul className="m-0 mx-auto max-w-[1400px] list-none p-0">
          {items.map((item) => (
            <li key={item.href + item.title}>
              <Link
                href={item.href}
                className="service-index-item group flex items-start justify-between gap-4 border-t border-[var(--ink)]/10 px-6 py-6 sm:px-10"
              >
                <span className="min-w-0">
                  <span className="block text-base font-bold sm:text-lg">{item.title}</span>
                  <span className="mt-1 block text-sm leading-relaxed opacity-55">
                    {item.description}
                  </span>
                </span>
                <ArrowIcon className="mt-1 h-4 w-4 shrink-0 opacity-30 transition-opacity group-hover:opacity-100" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {steps && steps.length > 0 ? (
        <section className="border-b border-[var(--ink)]/10">
          <div className="mx-auto max-w-[1400px] px-6 py-10 sm:px-10">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--ink)]/65">
              In sede
            </p>
          </div>
          <ol className="m-0 mx-auto grid max-w-[1400px] list-none p-0 md:grid-cols-3">
            {steps.map((step, i) => (
              <li
                key={step.title}
                className={`border-t border-[var(--ink)]/10 px-6 py-10 sm:px-10 md:border-t-0 ${
                  i < steps.length - 1 ? "md:border-r md:border-[var(--ink)]/10" : ""
                }`}
              >
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#5E0ED7]">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-3 text-lg font-bold uppercase tracking-[0.06em]">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink)]/60">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      <section className="bg-[var(--ink)] py-24 md:py-32">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/70">
            Non sai quale scegliere?
          </p>
          <h2 className="display-type mt-5 text-[clamp(1.75rem,5vw,3.25rem)] text-white">
            Te lo diciamo allo sportello.
          </h2>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link
              href="/prenota"
              className="brutal-cta-paper inline-flex items-center gap-3 bg-white px-8 py-4 text-sm font-bold uppercase tracking-[0.18em] transition-colors hover:bg-[#5E0ED7]"
            >
              Prenota in sede
              <ArrowIcon />
            </Link>
            <Link
              href="/area-clienti"
              className="inline-flex items-center border border-white/25 px-8 py-4 text-sm font-bold uppercase tracking-[0.18em] text-white transition-colors hover:border-[#22d3ee] hover:text-[#22d3ee]"
            >
              Area Clienti
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
