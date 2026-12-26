"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useInView, useReducedMotion } from "framer-motion";
import Container from "./Container";
import HomeServicesGrid from "./HomeServicesGrid";
import HomeReviews from "./HomeReviews";
import ClientAreaInteractiveHero from "./ClientAreaInteractiveHero";
import HomeSendSection from "./HomeSendSection";
import QuickIntentBar from "./QuickIntentBar";
import LocalPresenceSection from "./LocalPresenceSection";
import HomeLiveDeskSection from "./servizi/live/HomeLiveDeskSection";
import { values } from "@/lib/site-data";
import { TextReveal } from "@/components/motion/TextReveal";
import { FadeUp } from "@/components/motion/FadeUp";
import { ScaleCard } from "@/components/motion/ScaleCard";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function HairlineDraw({ delay = 0, className = "" }: { delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.1 });
  const reduced = useReducedMotion();
  return (
    <motion.div
      ref={ref}
      initial={reduced ? false : { scaleX: 0 }}
      animate={isInView || reduced ? { scaleX: 1 } : undefined}
      transition={{ duration: 1.1, ease: EASE, delay }}
      className={`origin-left ${className}`}
    />
  );
}

const VALUE_ICONS = [
  <svg key="s" viewBox="0 0 24 24" className="h-5 w-5" fill="none"><path d="M12 2l8 4v6c0 5.55-3.84 10.74-8 12-4.16-1.26-8-6.45-8-12V6l8-4z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /><path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  <svg key="z" viewBox="0 0 24 24" className="h-5 w-5" fill="none"><path d="M13 2L5 14h6l-1 8 9-14h-6l0-6z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>,
  <svg key="u" viewBox="0 0 24 24" className="h-5 w-5" fill="none"><circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="1.6" /><path d="M2 21v-2a4 4 0 014-4h6a4 4 0 014 4v2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /><circle cx="19" cy="8" r="3" stroke="currentColor" strokeWidth="1.6" /><path d="M22 21v-1.5a3 3 0 00-2.5-2.96" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>,
];

const STEPS = [
  {
    n: "01",
    title: "Ci racconti il problema",
    desc: "Che sia una bolletta troppo alta, una multa PagoPA o uno SPID da fare al volo, partiamo da quello che hai in mano.",
  },
  {
    n: "02",
    title: "Ti diciamo costi e tempi veri",
    desc: "Mettiamo sul tavolo le alternative chiare, con quanto spendi e in quanto tempo si chiude. Poi scegli tu con calma.",
  },
  {
    n: "03",
    title: "Se serve una mano dopo, ci trovi qui",
    desc: "Non spariamo dopo l'attivazione: se arriva un addebito strano o un pacco tarda, passi o ci chiami allo stesso numero.",
  },
];

const QUICK_DROP_SERVICES = [
  {
    tag: "Viaggiatori · In centro",
    title: "Deposito Bagagli",
    price: "Tariffa giornaliera",
    desc: "Lascia valigie e zaini in negozio a due passi dalla Circumvesuviana e dal lungomare. Prenoti dal telefono e ritiri quando vuoi.",
    href: "/deposito-bagagli",
    cta: "Prenota deposito bagagli",
  },
  {
    tag: "Ritiro pacchi · Codice LP",
    title: "Fermo Deposito Pacchi",
    price: "Da €0,50 al giorno",
    desc: "Fai consegnare i tuoi ordini online qui in agenzia invece di restare a casa ad aspettare il corriere. Ritiri con comodo fino alle 19:00.",
    href: "/fermo-deposito",
    cta: "Prenota fermo deposito",
  },
];

export default function HomeContent() {
  return (
    <>
      {/* ═══════════════════════════════════════
          ACCESSO RAPIDO PER BISOGNO
      ═══════════════════════════════════════ */}
      <QuickIntentBar />

      {/* ═══════════════════════════════════════
          SERVIZI
      ═══════════════════════════════════════ */}
      <section className="relative bg-[var(--paper)] py-20 md:py-28">
        <Container>
          <div className="mb-12 space-y-4">
            <FadeUp>
              <span className="inline-flex items-center gap-2 border border-[#5E0ED7]/25 bg-[#5E0ED7]/6 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.25em] text-[#5E0ED7]">
                <span className="h-1.5 w-1.5 bg-[#5E0ED7]" />
                Cosa facciamo ogni giorno
              </span>
            </FadeUp>

            <TextReveal>
              <h2 className="display-type text-[var(--ink)]" style={{ fontSize: "clamp(2.5rem, 6.5vw, 4.75rem)" }}>
                Dalla bolletta al sito web,
              </h2>
            </TextReveal>
            <TextReveal delay={0.1}>
              <h2 className="display-type text-[#5E0ED7]" style={{ fontSize: "clamp(2.5rem, 6.5vw, 4.75rem)" }}>
                sempre allo stesso banco.
              </h2>
            </TextReveal>

            <FadeUp delay={0.2}>
              <p className="max-w-xl text-base leading-relaxed text-[var(--ink)]/65 md:text-lg">
                Non devi girare mezza città tra tabaccherie, CAF e uffici postali. Qui trovi quasi tutto sotto lo stesso tetto, e ti spieghiamo ogni passaggio prima di firmare.
              </p>
            </FadeUp>

            <HairlineDraw delay={0.25} className="h-px w-36 bg-[#5E0ED7]" />
          </div>

          <FadeUp delay={0.15}>
            <HomeServicesGrid />
          </FadeUp>

          <FadeUp delay={0.1}>
            <div className="mt-12 text-center">
              <Link
                href="/servizi"
                className="group inline-flex items-center gap-3 border border-[var(--ink)]/20 bg-white px-8 py-4 text-sm font-bold uppercase tracking-[0.14em] text-[var(--ink)] transition-colors duration-200 hover:border-[#5E0ED7] hover:text-[#5E0ED7]"
              >
                Esplora tutti i servizi
                <svg viewBox="0 0 20 20" className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" fill="none">
                  <path d="M4.5 10h11M10.5 5l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </div>
          </FadeUp>
        </Container>
      </section>

      <HomeSendSection />

      {/* ═══════════════════════════════════════
          COME LAVORIAMO & PERCHÉ NOI
      ═══════════════════════════════════════ */}
      <section className="border-t border-[var(--ink)]/12 bg-[var(--paper)] py-20 md:py-28">
        <Container>
          <div className="mb-14 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <FadeUp>
                <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.25em] text-[#5E0ED7]">
                  Come lavoriamo
                </p>
              </FadeUp>
              <TextReveal>
                <h2 className="display-type text-[var(--ink)]" style={{ fontSize: "clamp(2.25rem, 6vw, 4.5rem)" }}>
                  Prima guardiamo le carte, poi decidiamo insieme.
                </h2>
              </TextReveal>
            </div>
            <FadeUp delay={0.15}>
              <p className="max-w-sm text-sm leading-relaxed text-[var(--ink)]/65 md:text-base">
                Niente vendite forzate o contratti letti di fretta: se un&apos;offerta non ti conviene, te lo diciamo subito.
              </p>
            </FadeUp>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <ScaleCard key={step.n} delay={0.08 + i * 0.08}>
                <div className="group relative h-full border border-[var(--ink)]/12 bg-white p-8 transition-colors duration-200 hover:border-[#5E0ED7]">
                  <div className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-[#5E0ED7] transition-transform duration-300 group-hover:scale-x-100" />
                  <p className="display-type text-5xl text-[#5E0ED7]/20">{step.n}</p>
                  <h3 className="mt-4 text-xl font-bold text-[var(--ink)]">{step.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--ink)]/65">{step.desc}</p>
                </div>
              </ScaleCard>
            ))}
          </div>

          <div className="mt-14 border-t border-[var(--ink)]/12 pt-14">
            <div className="grid gap-5 md:grid-cols-3">
              {values.map((val, i) => (
                <ScaleCard key={val.title} delay={0.06 + i * 0.08}>
                  <div className="h-full border border-[var(--ink)]/12 bg-[var(--paper)] p-7 transition-colors duration-200 hover:border-[var(--ink)]/30">
                    <div className="mb-4 inline-flex border border-[var(--ink)]/15 bg-white p-2.5 text-[#5E0ED7]">
                      {VALUE_ICONS[i]}
                    </div>
                    <h3 className="text-lg font-bold text-[var(--ink)]">{val.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--ink)]/65">{val.description}</p>
                  </div>
                </ScaleCard>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* ═══════════════════════════════════════
          SERVIZI RAPIDI IN SEDE (DEPOSITO & LOCKER)
      ═══════════════════════════════════════ */}
      <section className="border-t border-[var(--ink)]/12 bg-[var(--paper)] py-20 md:py-24">
        <Container>
          <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#5E0ED7]">
                Valigie e pacchi
              </p>
              <h2
                className="display-type mt-2 text-[var(--ink)]"
                style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)" }}
              >
                Devi lasciare una valigia o ritirare un pacco?
              </h2>
            </div>
            <p className="max-w-md text-sm text-[var(--ink)]/65">
              Prenoti dal telefono in un minuto e passi in Via Plinio 72 negli orari di apertura, senza aspettare il corriere a casa.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {QUICK_DROP_SERVICES.map((srv) => (
              <div
                key={srv.href}
                className="flex flex-col justify-between border border-[var(--ink)]/15 bg-white p-8 transition-colors hover:border-[#5E0ED7]"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--ink)]/50">
                      {srv.tag}
                    </span>
                    <span className="border border-[#5E0ED7]/25 bg-[#5E0ED7]/6 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#5E0ED7]">
                      {srv.price}
                    </span>
                  </div>
                  <h3 className="display-type mt-4 text-2xl text-[var(--ink)] md:text-3xl">
                    {srv.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--ink)]/65">
                    {srv.desc}
                  </p>
                </div>
                <div className="mt-7">
                  <Link
                    href={srv.href}
                    className="inline-flex items-center gap-2 bg-[var(--ink)] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#5E0ED7]"
                  >
                    {srv.cta} →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ═══════════════════════════════════════
          AREA CLIENTI
      ═══════════════════════════════════════ */}
      <ClientAreaInteractiveHero />

      {/* ═══════════════════════════════════════
          RECENSIONI
      ═══════════════════════════════════════ */}
      <section className="relative overflow-hidden bg-[var(--paper)] py-20 md:py-28">
        <Container>
          <div className="mb-12 flex flex-col items-center text-center">
            <FadeUp>
              <div className="mb-3 inline-flex items-center gap-2 border border-[var(--ink)]/15 bg-white px-3.5 py-1.5">
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <svg key={star} viewBox="0 0 20 20" className="h-4 w-4 text-amber-500" fill="currentColor">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--ink)]">
                  5★ su Google
                </span>
              </div>
            </FadeUp>
            <FadeUp delay={0.08}>
              <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#5E0ED7]">
                Chi passa da noi
              </p>
            </FadeUp>
            <TextReveal delay={0.12}>
              <h2 className="display-type mt-3 text-[var(--ink)]" style={{ fontSize: "clamp(2.25rem, 6vw, 4rem)" }}>
                Le recensioni di chi ci conosce.
              </h2>
            </TextReveal>
          </div>
        </Container>
        <HomeReviews />
      </section>

      {/* ═══════════════════════════════════════
          SPORTELLO LIVE · GESTIIO & DROPPOINT
      ═══════════════════════════════════════ */}
      <HomeLiveDeskSection />

      {/* ═══════════════════════════════════════
          SEDE FISICA, ORARI LIVE & CONTATTO DIRETTO
      ═══════════════════════════════════════ */}
      <LocalPresenceSection />

      {/* ═══════════════════════════════════════
          CTA FINALE
      ═══════════════════════════════════════ */}
      <section className="border-t border-[var(--ink)]/12 bg-[var(--paper)] py-24 md:py-32">
        <Container>
          <div className="mx-auto max-w-3xl text-center">
            <FadeUp>
              <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#5E0ED7]">
                Siamo in Via Plinio 72
              </p>
            </FadeUp>

            <TextReveal delay={0.08} className="mt-5">
              <h2 className="display-type text-[var(--ink)]" style={{ fontSize: "clamp(2.5rem, 7vw, 5rem)" }}>
                Passa in agenzia
              </h2>
            </TextReveal>
            <TextReveal delay={0.15}>
              <h2 className="display-type text-[#5E0ED7]" style={{ fontSize: "clamp(2.5rem, 6.5vw, 4.75rem)" }}>
                o scrivici su WhatsApp.
              </h2>
            </TextReveal>

            <FadeUp delay={0.25}>
              <p className="mx-auto mt-6 max-w-md text-base leading-relaxed text-[var(--ink)]/65">
                Se hai un dubbio prima di venire, mandaci una foto dell&apos;avviso o della bolletta: ti rispondiamo noi, non un risponditore automatico.
              </p>
            </FadeUp>

            <FadeUp delay={0.3}>
              <div className="mt-9 flex flex-wrap justify-center gap-4">
                <Link
                  href="/contatti"
                  className="brutal-cta-ink group inline-flex items-center gap-3 bg-[var(--ink)] px-8 py-4 text-sm font-bold uppercase tracking-[0.18em] text-white transition-colors duration-200 hover:bg-[#5E0ED7]"
                >
                  Parla con noi
                  <svg viewBox="0 0 20 20" className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" fill="none">
                    <path d="M4.5 10h11M10.5 5l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
                <Link
                  href="/servizi"
                  className="inline-flex items-center border border-[var(--ink)]/25 bg-white px-8 py-4 text-sm font-bold uppercase tracking-[0.18em] text-[var(--ink)] transition-colors duration-200 hover:border-[#5E0ED7] hover:text-[#5E0ED7]"
                >
                  Vedi i servizi
                </Link>
              </div>
            </FadeUp>
          </div>
        </Container>
      </section>
    </>
  );
}
