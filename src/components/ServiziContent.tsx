"use client";

/**
 * Callers: src/app/servizi/page.tsx (ServiziPage).
 * API/schema: none — client UI over serviceCategories + *SlugByCatalogTitle helpers.
 * User: piste lunghe + movimento; follow-up: no clip of service links in sticky rooms
 */

const DEFAULT_HEADER_H = 72;
const DEFAULT_RAIL_H = 52;
/** Track length: room stays pinned longer; inner content still drifts with scroll */
const ROOM_TRACK_FACTOR = 2.35;
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { serviceCategories, type ServiceCategory } from "@/lib/site-data";
import { getPaymentServiceSlugByCatalogTitle } from "@/lib/payment-services";
import { getPhoneServiceSlugByCatalogTitle } from "@/lib/phone-services";
import { getEnergyServiceSlugByCatalogTitle } from "@/lib/energy-services";
import { getLogisticsServiceSlugByCatalogTitle } from "@/lib/logistics-services";
import { getDigitalServiceSlugByCatalogTitle } from "@/lib/digital-services";
import { getWebAgencyServiceSlugByCatalogTitle } from "@/lib/web-agency-services";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const ACCENT = "#5E0ED7";

type Need = {
  id: string;
  prompt: string;
  detail: string;
  time: string;
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
};

const needs: Need[] = [
  {
    id: "pagamenti",
    prompt: "Devo pagare",
    detail: "Bollettini, F24, PagoPA, bollo auto",
    time: "5 min",
    primary: { label: "Apri Area Clienti", href: "/area-clienti" },
    secondary: { label: "Vedi pagamenti", href: "/servizi/pagamenti" },
  },
  {
    id: "telefonia",
    prompt: "Telefono o fibra",
    detail: "Iliad, Fastweb, Ho., Digi — in sede",
    time: "stesso giorno",
    primary: { label: "Prenota in sede", href: "/prenota" },
    secondary: { label: "Vedi operatori", href: "/servizi/telefonia" },
  },
  {
    id: "energia",
    prompt: "Bolletta troppo alta",
    detail: "Luce e gas: confronto e cambio fornitore",
    time: "2–5 gg",
    primary: { label: "Confronta bolletta", href: "/servizi/energia" },
    secondary: { label: "Prenota consulenza", href: "/consulenza?service=energia" },
  },
  {
    id: "logistica",
    prompt: "Spedire o depositare",
    detail: "BRT, SEND, fermo deposito, bagagli",
    time: "oggi",
    primary: { label: "Spedisci ora", href: "/servizi/logistica/spedizioni-nazionali" },
    secondary: { label: "Fermo deposito", href: "/fermo-deposito" },
  },
  {
    id: "digitali",
    prompt: "SPID, PEC, firma",
    detail: "Identità digitale attiva in sede",
    time: "20 min",
    primary: { label: "Attiva SPID", href: "/servizi/digitali/spid" },
    secondary: { label: "Tutti i digitali", href: "/servizi/digitali" },
  },
  {
    id: "web-agency",
    prompt: "Mi serve un sito",
    detail: "Siti, e-commerce, gestionali",
    time: "da 21 gg",
    primary: { label: "Parla con la web agency", href: "/web-agency" },
    secondary: { label: "Vedi servizi", href: "/servizi/web-agency" },
  },
];

const roomMeta: Record<
  string,
  { href: string; cta: string; ink: boolean; verb: string }
> = {
  pagamenti: {
    href: "/servizi/pagamenti",
    cta: "Entra nei pagamenti",
    ink: false,
    verb: "Porti il foglio. Lo paghiamo.",
  },
  telefonia: {
    href: "/servizi/telefonia",
    cta: "Scegli l'operatore",
    ink: true,
    verb: "Ti spieghiamo le differenze. Attiviamo in sede.",
  },
  energia: {
    href: "/servizi/energia",
    cta: "Apri energia",
    ink: false,
    verb: "Guardiamo la bolletta. Ti diciamo se puoi spendere meno.",
  },
  logistica: {
    href: "/servizi/logistica",
    cta: "Apri logistica",
    ink: true,
    verb: "Etichetta, ritiro, deposito. Tu porti. Noi gestiamo.",
  },
  digitali: {
    href: "/servizi/digitali",
    cta: "Apri digitali",
    ink: false,
    verb: "Un documento. Esci con tutto attivo.",
  },
  "web-agency": {
    href: "/web-agency",
    cta: "Apri web agency",
    ink: true,
    verb: "Costi chiari prima di iniziare. Niente sorprese.",
  },
};

function resolveServiceHref(categoryId: string, title: string): string {
  if (categoryId === "pagamenti") {
    const slug = getPaymentServiceSlugByCatalogTitle(title);
    return slug ? `/servizi/pagamenti/${slug}` : "/servizi/pagamenti";
  }
  if (categoryId === "telefonia") {
    const slug = getPhoneServiceSlugByCatalogTitle(title);
    return slug ? `/servizi/telefonia/${slug}` : "/servizi/telefonia";
  }
  if (categoryId === "energia") {
    const slug = getEnergyServiceSlugByCatalogTitle(title);
    return slug ? `/servizi/energia/${slug}` : "/servizi/energia";
  }
  if (categoryId === "logistica") {
    if (title === "Deposito bagagli") return "/deposito-bagagli";
    if (title === "Fermo deposito pacchi") return "/fermo-deposito";
    if (title === "Invio pratiche SEND") return "/send";
    const slug = getLogisticsServiceSlugByCatalogTitle(title);
    return slug ? `/servizi/logistica/${slug}` : "/servizi/logistica";
  }
  if (categoryId === "digitali") {
    const slug = getDigitalServiceSlugByCatalogTitle(title);
    return slug ? `/servizi/digitali/${slug}` : "/servizi/digitali";
  }
  if (categoryId === "web-agency") {
    const slug = getWebAgencyServiceSlugByCatalogTitle(title);
    return slug ? `/servizi/web-agency/${slug}` : "/web-agency";
  }
  return "/servizi";
}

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

type StickyCategoryRoomProps = {
  cat: ServiceCategory;
  index: number;
  total: number;
  pinTop: number;
  /** True when motion should be off (incl. while preference is still unknown). */
  reduceMotion: boolean;
  setRoomRef: (id: string, el: HTMLElement | null) => void;
};

function StickyCategoryRoom({
  cat,
  index,
  total,
  pinTop,
  reduceMotion,
  setRoomRef,
}: StickyCategoryRoomProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const meta = roomMeta[cat.id] ?? {
    href: `/servizi/${cat.id}`,
    cta: "Apri",
    ink: index % 2 === 1,
    verb: cat.subtitle,
  };
  const ink = meta.ink;

  // Progress while the tall track is pinned under the chrome (not viewport top).
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: [`start ${pinTop}px`, `end ${pinTop}px`],
  });

  // Soft drift on copy only — never on the interactive list (avoids clipping links).
  const contentY = useTransform(
    scrollYProgress,
    [0, 0.55, 1],
    reduceMotion ? [0, 0, 0] : [10, -28, -36],
  );
  const progressScale = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.12, 0.55, 1], [0.95, 1, 1, 0.92]);

  const bindTrackRef = useCallback(
    (el: HTMLDivElement | null) => {
      trackRef.current = el;
      setRoomRef(cat.id, el);
    },
    [cat.id, setRoomRef],
  );

  if (reduceMotion) {
    return (
      <div
        id={cat.id}
        data-room-id={cat.id}
        ref={bindTrackRef}
        style={{ scrollMarginTop: pinTop }}
      >
        <CategoryRoomPanel
          cat={cat}
          index={index}
          total={total}
          ink={ink}
          meta={meta}
          reduced
        />
      </div>
    );
  }

  return (
    <div
      id={cat.id}
      data-room-id={cat.id}
      ref={bindTrackRef}
      className="relative"
      style={{
        height: `calc((100dvh - ${pinTop}px) * ${ROOM_TRACK_FACTOR})`,
        scrollMarginTop: pinTop,
      }}
    >
      <section
        className={`sticky overflow-y-auto overscroll-contain border-b border-[var(--ink)]/10 ${
          ink ? "bg-[var(--ink)] text-white" : "bg-[var(--paper)] text-[var(--ink)]"
        }`}
        style={{
          top: pinTop,
          height: `calc(100dvh - ${pinTop}px)`,
          zIndex: index + 1,
        }}
        aria-label={`${cat.title}, stanza ${index + 1} di ${total}`}
      >
        <motion.div
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-0.5 origin-left"
          style={{
            scaleX: progressScale,
            backgroundColor: ink ? "#22d3ee" : ACCENT,
          }}
          aria-hidden
        />

        <div className="mx-auto grid h-full min-h-0 max-w-[1400px] lg:grid-cols-[0.92fr_1.08fr] lg:grid-rows-1">
          <motion.div
            style={{ y: contentY, opacity: titleOpacity }}
            className={`flex min-h-0 flex-col justify-between border-b p-6 sm:p-10 lg:border-b-0 lg:border-r lg:p-14 ${
              ink ? "border-white/10" : "border-[var(--ink)]/10"
            }`}
          >
            <div>
              <p
                className={`text-[10px] font-bold uppercase tracking-[0.22em] ${
                  ink ? "text-white/35" : "text-[var(--ink)]/40"
                }`}
              >
                Stanza {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")} ·{" "}
                {cat.items.length} servizi
              </p>
              <h2 className="display-type mt-6 text-[clamp(2.4rem,6vw,4.5rem)]">{cat.title}</h2>
              <p
                className={`mt-5 max-w-md text-base leading-relaxed ${
                  ink ? "text-white/55" : "text-[var(--ink)]/60"
                }`}
              >
                {meta.verb}
              </p>
            </div>

            <div className="mt-12 flex flex-wrap gap-3">
              <Link
                href={meta.href}
                className={`inline-flex items-center gap-3 px-7 py-4 text-xs font-bold uppercase tracking-[0.18em] transition-colors ${
                  ink
                    ? "brutal-cta-paper bg-white hover:bg-[#5E0ED7]"
                    : "brutal-cta-ink bg-[var(--ink)] hover:bg-[#5E0ED7]"
                }`}
              >
                {meta.cta}
                <ArrowIcon />
              </Link>
              <Link
                href="/prenota"
                className={`inline-flex items-center border px-7 py-4 text-xs font-bold uppercase tracking-[0.18em] transition-colors ${
                  ink
                    ? "border-white/25 text-white hover:border-[#22d3ee] hover:text-[#22d3ee]"
                    : "border-[var(--ink)]/20 text-[var(--ink)] hover:border-[#5E0ED7] hover:text-[#5E0ED7]"
                }`}
              >
                Prenota
              </Link>
            </div>
          </motion.div>

          {/* Interactive list: no y-transform; min-h-0 so overflow scroll actually works */}
          <div className="flex min-h-0 flex-col justify-start overflow-y-auto overscroll-contain py-4 lg:justify-center lg:py-8">
            <ul className="m-0 list-none p-0">
              {cat.items.map((item) => {
                const href = resolveServiceHref(cat.id, item.title);
                return (
                  <li key={item.title}>
                    <Link
                      href={href}
                      className={`service-index-item group flex items-start justify-between gap-4 px-6 py-5 sm:px-10 ${
                        ink ? "service-index-item--on-ink" : ""
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="block text-sm font-bold sm:text-base">{item.title}</span>
                        <span
                          className={`mt-1 block text-xs leading-relaxed sm:text-sm ${
                            ink ? "text-white/45" : "text-[var(--ink)]/50"
                          }`}
                        >
                          {item.description}
                        </span>
                      </span>
                      <span className="mt-1 shrink-0 opacity-30 transition-opacity group-hover:opacity-100">
                        <ArrowIcon className="h-4 w-4" />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

function CategoryRoomPanel({
  cat,
  index,
  total,
  ink,
  meta,
  reduced,
}: {
  cat: ServiceCategory;
  index: number;
  total: number;
  ink: boolean;
  meta: { href: string; cta: string; ink: boolean; verb: string };
  reduced?: boolean;
}) {
  return (
    <section
      className={`border-b border-[var(--ink)]/10 ${
        ink ? "bg-[var(--ink)] text-white" : "bg-[var(--paper)] text-[var(--ink)]"
      } ${reduced ? "relative scroll-mt-36" : ""}`}
      aria-label={`${cat.title}, stanza ${index + 1} di ${total}`}
    >
      <div className="mx-auto grid min-h-[min(92vh,920px)] max-w-[1400px] lg:grid-cols-[0.92fr_1.08fr]">
        <div
          className={`flex flex-col justify-between border-b p-6 sm:p-10 lg:border-b-0 lg:border-r lg:p-14 ${
            ink ? "border-white/10" : "border-[var(--ink)]/10"
          }`}
        >
          <div>
            <p
              className={`text-[10px] font-bold uppercase tracking-[0.22em] ${
                ink ? "text-white/35" : "text-[var(--ink)]/40"
              }`}
            >
              Stanza {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")} ·{" "}
              {cat.items.length} servizi
            </p>
            <h2 className="display-type mt-6 text-[clamp(2.4rem,6vw,4.5rem)]">{cat.title}</h2>
            <p
              className={`mt-5 max-w-md text-base leading-relaxed ${
                ink ? "text-white/55" : "text-[var(--ink)]/60"
              }`}
            >
              {meta.verb}
            </p>
          </div>
          <div className="mt-12 flex flex-wrap gap-3">
            <Link
              href={meta.href}
              className={`inline-flex items-center gap-3 px-7 py-4 text-xs font-bold uppercase tracking-[0.18em] transition-colors ${
                ink
                  ? "brutal-cta-paper bg-white hover:bg-[#5E0ED7]"
                  : "brutal-cta-ink bg-[var(--ink)] hover:bg-[#5E0ED7]"
              }`}
            >
              {meta.cta}
              <ArrowIcon />
            </Link>
            <Link
              href="/prenota"
              className={`inline-flex items-center border px-7 py-4 text-xs font-bold uppercase tracking-[0.18em] transition-colors ${
                ink
                  ? "border-white/25 text-white hover:border-[#22d3ee] hover:text-[#22d3ee]"
                  : "border-[var(--ink)]/20 text-[var(--ink)] hover:border-[#5E0ED7] hover:text-[#5E0ED7]"
              }`}
            >
              Prenota
            </Link>
          </div>
        </div>
        <div className="flex flex-col justify-center py-4 lg:py-8">
          <ul className="m-0 list-none p-0">
            {cat.items.map((item) => {
              const href = resolveServiceHref(cat.id, item.title);
              return (
                <li key={item.title}>
                  <Link
                    href={href}
                    className={`service-index-item group flex items-start justify-between gap-4 px-6 py-5 sm:px-10 ${
                      ink ? "service-index-item--on-ink" : ""
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="block text-sm font-bold sm:text-base">{item.title}</span>
                      <span
                        className={`mt-1 block text-xs leading-relaxed sm:text-sm ${
                          ink ? "text-white/45" : "text-[var(--ink)]/50"
                        }`}
                      >
                        {item.description}
                      </span>
                    </span>
                    <span className="mt-1 shrink-0 opacity-30 transition-opacity group-hover:opacity-100">
                      <ArrowIcon className="h-4 w-4" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

export default function ServiziContent() {
  const reducedMotionPref = useReducedMotion();
  // Treat unknown as reduced to avoid a motion/sticky flash before preference resolves.
  const reduceMotion = reducedMotionPref !== false;
  const [activeNeed, setActiveNeed] = useState<string | null>(null);
  const [activeRoom, setActiveRoom] = useState<string>(serviceCategories[0]?.id ?? "pagamenti");
  const [chrome, setChrome] = useState({ header: DEFAULT_HEADER_H, rail: DEFAULT_RAIL_H });
  const roomRefs = useRef<Record<string, HTMLElement | null>>({});
  const scrollTimeoutRef = useRef<number | null>(null);
  const resultPanelRef = useRef<HTMLDivElement | null>(null);
  const railRef = useRef<HTMLElement | null>(null);
  const pinTopRef = useRef(DEFAULT_HEADER_H + DEFAULT_RAIL_H);

  const setRoomRef = useCallback((id: string, el: HTMLElement | null) => {
    roomRefs.current[id] = el;
  }, []);

  const selected = needs.find((n) => n.id === activeNeed) ?? null;
  const dur = reduceMotion ? 0.01 : 0.7;
  const pinTop = chrome.header + chrome.rail;
  pinTopRef.current = pinTop;

  const scrollToRoom = useCallback(
    (id: string) => {
      const el = roomRefs.current[id];
      if (!el) return;
      el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    },
    [reduceMotion],
  );

  const engageNeed = useCallback(
    (id: string) => {
      setActiveNeed(id);
      setActiveRoom(id);
      if (scrollTimeoutRef.current != null) window.clearTimeout(scrollTimeoutRef.current);
      scrollTimeoutRef.current = window.setTimeout(() => {
        scrollToRoom(id);
        resultPanelRef.current?.focus();
      }, reduceMotion ? 0 : 280);
    },
    [reduceMotion, scrollToRoom],
  );

  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current != null) window.clearTimeout(scrollTimeoutRef.current);
    };
  }, []);

  // Keep category rail flush under the real fixed header height (no overlap / no gap).
  useEffect(() => {
    const header = document.querySelector(".site-header");
    const rail = railRef.current;

    const measure = () => {
      const headerH = header instanceof HTMLElement ? header.getBoundingClientRect().height : DEFAULT_HEADER_H;
      const railH = rail ? rail.getBoundingClientRect().height : DEFAULT_RAIL_H;
      setChrome((prev) =>
        prev.header === headerH && prev.rail === railH ? prev : { header: headerH, rail: railH },
      );
    };

    measure();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    if (ro && header) ro.observe(header);
    if (ro && rail) ro.observe(rail);
    window.addEventListener("resize", measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  // With sticky stacked rooms, the active room is the last one whose top has reached the pin line.
  useEffect(() => {
    const syncActiveRoom = () => {
      const line = pinTopRef.current + 4;
      let current = serviceCategories[0]?.id ?? "pagamenti";
      for (const cat of serviceCategories) {
        const el = roomRefs.current[cat.id];
        if (!el) continue;
        if (el.getBoundingClientRect().top <= line) {
          current = cat.id;
        }
      }
      setActiveRoom((prev) => (prev === current ? prev : current));
    };

    syncActiveRoom();
    window.addEventListener("scroll", syncActiveRoom, { passive: true });
    window.addEventListener("resize", syncActiveRoom);
    return () => {
      window.removeEventListener("scroll", syncActiveRoom);
      window.removeEventListener("resize", syncActiveRoom);
    };
  }, []);

  return (
    <div className="bg-[var(--paper)] text-[var(--ink)]">
      {/* ═══ HERO — interactive sportello ═══ */}
      <section className="relative min-h-dvh border-b border-[var(--ink)]/10 pt-28 md:pt-32">
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
          <div
            className="absolute -right-24 top-24 h-[42vw] max-h-[520px] w-[42vw] max-w-[520px] rounded-full opacity-[0.07]"
            style={{ background: `radial-gradient(circle, ${ACCENT} 0%, transparent 70%)` }}
          />
        </div>

        <div className="relative mx-auto grid max-w-[1400px] gap-10 px-5 pb-16 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-0 lg:px-10 lg:pb-0">
          <div className="flex flex-col justify-end lg:border-r lg:border-[var(--ink)]/10 lg:pb-16 lg:pr-12">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--ink)]/40">
              Sportello servizi · Via Plinio 72
            </p>

            <h1 className="display-type m-0 mt-8 p-0 text-[clamp(2.75rem,8vw,5.75rem)] text-[var(--ink)]">
              <span className="block overflow-hidden">
                <motion.span
                  className="block"
                  initial={{ y: "110%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: dur, ease: EASE }}
                >
                  Non guardare.
                </motion.span>
              </span>
              <span className="block overflow-hidden">
                <motion.span
                  className="block"
                  style={{ color: ACCENT }}
                  initial={{ y: "110%" }}
                  animate={{ y: "0%" }}
                  transition={{ delay: reduceMotion ? 0 : 0.12, duration: dur, ease: EASE }}
                >
                  Scegli.
                </motion.span>
              </span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reduceMotion ? 0 : 0.45, duration: dur * 0.8, ease: EASE }}
              className="mt-6 max-w-md text-base leading-relaxed text-[var(--ink)]/65 sm:text-lg"
            >
              Dimmi cosa ti serve. Ti porto al servizio giusto — e a cosa fare adesso.
            </motion.p>

            <AnimatePresence mode="wait">
              {selected ? (
                <motion.div
                  key={selected.id}
                  ref={resultPanelRef}
                  tabIndex={-1}
                  role="status"
                  aria-live="polite"
                  initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.35, ease: EASE }}
                  className="mt-10 border border-[var(--ink)] bg-[var(--ink)] p-6 text-white outline-none sm:p-8"
                >
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/40">
                    Cosa fare ora · {selected.time}
                  </p>
                  <p className="mt-3 text-2xl font-bold uppercase tracking-[0.04em] sm:text-3xl">
                    {selected.prompt}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-white/55">{selected.detail}</p>
                  <div className="mt-7 flex flex-wrap gap-3">
                    <Link
                      href={selected.primary.href}
                      className="brutal-cta-paper inline-flex items-center gap-3 bg-white px-6 py-3.5 text-xs font-bold uppercase tracking-[0.18em] transition-colors hover:bg-[#5E0ED7]"
                    >
                      {selected.primary.label}
                      <ArrowIcon />
                    </Link>
                    <Link
                      href={selected.secondary.href}
                      className="inline-flex items-center border border-white/25 px-6 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-white transition-colors hover:border-[#22d3ee] hover:text-[#22d3ee]"
                    >
                      {selected.secondary.label}
                    </Link>
                    <button
                      type="button"
                      onClick={() => scrollToRoom(selected.id)}
                      className="inline-flex items-center px-2 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-white/45 transition-colors hover:text-white"
                    >
                      Scendi nella stanza ↓
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.p
                  key="hint"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="mt-10 text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--ink)]/35"
                >
                  Seleziona un bisogno dall&apos;elenco
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <div className="flex flex-col lg:pb-0">
            <div
              role="radiogroup"
              aria-label="Di cosa hai bisogno"
              className="grid flex-1 grid-cols-1 border-t border-[var(--ink)]/10 sm:grid-cols-2 lg:border-t-0"
            >
              {needs.map((need, i) => {
                const isOn = activeNeed === need.id;
                return (
                  <motion.button
                    key={need.id}
                    type="button"
                    role="radio"
                    aria-checked={isOn}
                    onClick={() => engageNeed(need.id)}
                    initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: reduceMotion ? 0 : 0.2 + i * 0.05, duration: dur * 0.7, ease: EASE }}
                    className={`group relative flex min-h-[7.5rem] flex-col items-start justify-between border-b border-[var(--ink)]/10 p-5 text-left transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#5E0ED7] sm:min-h-[9rem] sm:p-6 ${
                      i % 2 === 0 ? "sm:border-r" : ""
                    } ${
                      isOn
                        ? "bg-[var(--ink)] text-white"
                        : "bg-transparent text-[var(--ink)] hover:bg-[color-mix(in_srgb,var(--paper)_88%,var(--ink))]"
                    }`}
                  >
                    <span
                      className={`text-[10px] font-bold uppercase tracking-[0.2em] ${
                        isOn ? "text-[#22d3ee]" : "text-[var(--ink)]/35"
                      }`}
                    >
                      {need.time}
                    </span>
                    <span className="mt-auto pr-8">
                      <span className="display-type block text-[clamp(1.35rem,2.4vw,1.85rem)] leading-[1.05]">
                        {need.prompt}
                      </span>
                      <span
                        className={`mt-2 block text-xs leading-snug ${
                          isOn ? "text-white/50" : "text-[var(--ink)]/45"
                        }`}
                      >
                        {need.detail}
                      </span>
                    </span>
                    <span
                      className={`absolute bottom-5 right-5 transition-transform duration-300 ${
                        isOn
                          ? "text-white"
                          : "text-[var(--ink)]/25 group-hover:translate-x-1 group-hover:text-[#5E0ED7]"
                      }`}
                    >
                      <ArrowIcon className="h-5 w-5" />
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Category chrome: rail glued under fixed navbar, rooms pin under rail */}
      <nav
        ref={railRef}
        aria-label="Categorie servizi"
        className="sticky z-[25] border-b border-[var(--ink)]/10 bg-[var(--paper)]"
        style={{ top: chrome.header }}
      >
        <div className="mx-auto flex max-w-[1400px] overflow-x-auto">
          {serviceCategories.map((cat) => {
            const on = activeRoom === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                aria-current={on ? "true" : undefined}
                aria-controls={cat.id}
                onClick={() => {
                  setActiveNeed(cat.id);
                  setActiveRoom(cat.id);
                  scrollToRoom(cat.id);
                }}
                className={`shrink-0 border-r border-[var(--ink)]/10 px-5 py-3.5 text-[10px] font-bold uppercase tracking-[0.18em] transition-colors duration-200 ${
                  on
                    ? "bg-[var(--ink)] text-white"
                    : "text-[var(--ink)]/45 hover:bg-[var(--ink)]/5 hover:text-[var(--ink)]"
                }`}
              >
                {cat.title}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Long tracks + sticky slide-over + inner scroll drift */}
      <div className={reduceMotion ? undefined : "relative isolate"}>
        {serviceCategories.map((cat, index) => (
          <StickyCategoryRoom
            key={cat.id}
            cat={cat}
            index={index}
            total={serviceCategories.length}
            pinTop={pinTop}
            reduceMotion={reduceMotion}
            setRoomRef={setRoomRef}
          />
        ))}
      </div>

      <section className="bg-[var(--ink)] py-28 md:py-36">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/40">
            Non trovi quello che ti serve?
          </p>
          <h2 className="display-type mt-6 text-[clamp(2rem,6vw,4rem)] text-white">
            Chiedilo allo sportello.
          </h2>
          <p className="mx-auto mt-6 max-w-md text-base leading-relaxed text-white/55">
            Se non lo facciamo, ti diciamo dove andare. Senza girarci intorno.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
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
            <Link
              href="/contatti"
              className="inline-flex items-center px-4 py-4 text-sm font-bold uppercase tracking-[0.18em] text-white/40 transition-colors hover:text-white"
            >
              Contatti
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
