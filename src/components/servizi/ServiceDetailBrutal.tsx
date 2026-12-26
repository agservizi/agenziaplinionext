/**
 * Callers: /servizi/{pagamenti|telefonia|energia|logistica|digitali|web-agency}/[slug]/page.tsx
 * API: none. Schema: BrutalService (= CMS ServiceRow fields).
 * User: "il testo finisce sotto il menu nelle sottopagine servizi" — aside top clear of fixed header
 */
import Link from "next/link";

export type BrutalService = {
  slug: string;
  title: string;
  shortDescription: string;
  heroDescription: string;
  customerBenefits: string[];
  requiredInfo: string[];
  notes: string[];
  officialSources?: Array<{ label: string; url: string }>;
};

export type BrutalCta = { label: string; href: string };

export type ServiceDetailBrutalProps = {
  categoryLabel: string;
  categoryHref: string;
  service: BrutalService;
  related: Array<{ slug: string; title: string }>;
  relatedBasePath: string;
  primaryCta: BrutalCta;
  secondaryCta?: BrutalCta;
  steps?: Array<{ title: string; text: string }>;
  processLabel?: string;
};

const DEFAULT_STEPS = [
  {
    title: "Verifica",
    text: "Controlliamo insieme i dati prima di procedere.",
  },
  {
    title: "Esecuzione",
    text: "Gestiamo la pratica in sede, senza giri inutili.",
  },
  {
    title: "Conferma",
    text: "Esci con ricevuta o pratica avviata, chiara.",
  },
];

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

export default function ServiceDetailBrutal({
  categoryLabel,
  categoryHref,
  service,
  related,
  relatedBasePath,
  primaryCta,
  secondaryCta,
  steps = DEFAULT_STEPS,
  processLabel = "Come funziona",
}: ServiceDetailBrutalProps) {
  const back = secondaryCta ?? { label: `Torna a ${categoryLabel}`, href: categoryHref };

  return (
    <div className="bg-[var(--paper)] text-[var(--ink)]">
      <section className="grid min-h-[min(88dvh,820px)] border-b border-[var(--ink)]/10 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="flex flex-col justify-end px-6 pb-14 pt-32 sm:px-10 md:px-12 md:pb-20 lg:border-r lg:border-[var(--ink)]/10">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--ink)]/65">
            {categoryLabel} · Via Plinio 72
          </p>
          <h1 className="display-type mt-3 text-[clamp(2.4rem,6.5vw,4.75rem)] text-[var(--ink)]">
            {service.title}
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-[var(--ink)]/65 sm:text-lg">
            {service.heroDescription}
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
              href={back.href}
              className="inline-flex items-center border border-[var(--ink)]/20 px-7 py-4 text-xs font-bold uppercase tracking-[0.18em] text-[var(--ink)] transition-colors hover:border-[#5E0ED7] hover:text-[#5E0ED7]"
            >
              {back.label}
            </Link>
          </div>
        </div>

        <aside className="flex flex-col justify-between bg-[var(--ink)] p-6 text-white sm:p-10 md:p-12 lg:pt-36">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#22d3ee]/80">
              Prima di venire
            </p>
            <p className="mt-3 text-sm leading-relaxed text-white/55">{service.shortDescription}</p>
          </div>
          <div className="mt-10">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/35">
              Cosa portare
            </p>
            <ul className="mt-4 m-0 list-none space-y-0 p-0">
              {service.requiredInfo.map((item) => (
                <li
                  key={item}
                  className="border-t border-white/10 py-3.5 text-sm leading-snug text-white/80"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </section>

      <section className="border-b border-[var(--ink)]/10">
        <div className="mx-auto max-w-[1400px] px-6 py-10 sm:px-10">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--ink)]/65">
            {processLabel}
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
              <h2 className="mt-3 text-lg font-bold uppercase tracking-[0.06em] text-[var(--ink)]">
                {step.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink)]/60">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-b border-[var(--ink)]/10">
        <div className="mx-auto grid max-w-[1400px] lg:grid-cols-[0.85fr_1.15fr]">
          <div className="border-b border-[var(--ink)]/10 p-6 sm:p-10 lg:border-b-0 lg:border-r lg:border-[var(--ink)]/10 lg:p-14">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--ink)]/65">
              Perché da noi
            </p>
            <h2 className="display-type mt-5 text-[clamp(1.75rem,4vw,3rem)]">Cosa ottieni</h2>
          </div>
          <ul className="m-0 list-none p-0">
            {service.customerBenefits.map((item) => (
              <li key={item}>
                <div className="service-index-item px-6 py-5 text-sm leading-relaxed opacity-80 sm:px-10 sm:text-base">
                  {item}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {service.notes.length > 0 ? (
        <section className="border-b border-[var(--ink)]/10 bg-[var(--ink)] text-white">
          <div className="mx-auto max-w-[1400px] px-6 py-14 sm:px-10 lg:px-14">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/35">
              Note operative
            </p>
            <ul className="mt-6 m-0 grid list-none gap-0 p-0 md:grid-cols-2">
              {service.notes.map((item) => (
                <li
                  key={item}
                  className="border-t border-white/10 py-4 pr-6 text-sm leading-relaxed text-white/65"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {service.officialSources && service.officialSources.length > 0 ? (
        <section className="border-b border-[var(--ink)]/10">
          <div className="mx-auto max-w-[1400px] px-6 py-12 sm:px-10">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--ink)]/65">
              Fonti ufficiali
            </p>
            <ul className="mt-5 m-0 flex list-none flex-wrap gap-2 p-0">
              {service.officialSources.map((src) => (
                <li key={src.url}>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex border border-[var(--ink)]/15 px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--ink)]/70 transition hover:border-[#5E0ED7] hover:text-[#5E0ED7]"
                  >
                    {src.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {related.length > 0 ? (
        <section className="border-b border-[var(--ink)]/10">
          <div className="mx-auto max-w-[1400px]">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--ink)]/10 px-6 py-10 sm:px-10">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--ink)]/65">
                  Stessa categoria
                </p>
                <h2 className="display-type mt-3 text-[clamp(1.5rem,3.5vw,2.5rem)]">
                  Altri servizi
                </h2>
              </div>
              <Link
                href={categoryHref}
                className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--ink)]/70 transition hover:text-[#5E0ED7]"
              >
                Vedi tutti →
              </Link>
            </div>
            <ul className="m-0 list-none p-0">
              {related.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`${relatedBasePath}/${item.slug}`}
                    className="service-index-item group flex items-center justify-between gap-4 border-t border-[var(--ink)]/10 px-6 py-5 sm:px-10"
                  >
                    <span className="text-sm font-bold sm:text-base">{item.title}</span>
                    <ArrowIcon className="h-4 w-4 opacity-30 transition-opacity group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section className="bg-[var(--ink)] py-24 md:py-32">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/70">Pronto?</p>
          <h2 className="display-type mt-5 text-[clamp(1.75rem,5vw,3.25rem)] text-white">
            Vieni in sede o prenota.
          </h2>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link
              href={primaryCta.href}
              className="brutal-cta-paper inline-flex items-center gap-3 bg-white px-8 py-4 text-sm font-bold uppercase tracking-[0.18em] transition-colors hover:bg-[#5E0ED7]"
            >
              {primaryCta.label}
              <ArrowIcon />
            </Link>
            <Link
              href="/prenota"
              className="inline-flex items-center border border-white/25 px-8 py-4 text-sm font-bold uppercase tracking-[0.18em] text-white transition-colors hover:border-[#22d3ee] hover:text-[#22d3ee]"
            >
              Prenota
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
