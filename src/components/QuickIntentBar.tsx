"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { serviceCategories } from "@/lib/site-data";

type QuickAction = {
  label: string;
  hint: string;
  href: string;
  category: string;
};

const DIRECT_INTENTS: QuickAction[] = [
  {
    label: "Attiva SPID",
    hint: "Vieni con un documento, esci attivo",
    href: "/servizi/digitali/spid",
    category: "Servizi Digitali",
  },
  {
    label: "Bollettini e PagoPA",
    hint: "Porti l'avviso e paghi al volo",
    href: "/servizi/pagamenti/pagopa",
    category: "Pagamenti",
  },
  {
    label: "Spedisci un pacco",
    hint: "BRT e corrieri senza stampare nulla",
    href: "/send",
    category: "Spedizioni",
  },
  {
    label: "Deposito bagagli",
    hint: "Lasci le valigie a due passi dal centro",
    href: "/deposito-bagagli",
    category: "Logistica",
  },
  {
    label: "Fermo deposito pacchi",
    hint: "Ritiri da €0,50/giorno quando vuoi",
    href: "/fermo-deposito",
    category: "Logistica",
  },
  {
    label: "Luce e gas",
    hint: "Portaci l'ultima bolletta e controlliamo",
    href: "/servizi/energia",
    category: "Energia",
  },
  {
    label: "Telefonia e fibra",
    hint: "Iliad, Fastweb, Ho. con verifica copertura",
    href: "/servizi/telefonia",
    category: "Telefonia",
  },
  {
    label: "Siti web e gestionali",
    hint: "Costruiti su misura per la tua attività",
    href: "/web-agency",
    category: "Web Agency",
  },
];

function slugifyService(title: string): string {
  return title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function QuickIntentBar() {
  const [query, setQuery] = useState("");

  const allServices = useMemo(() => {
    const items: QuickAction[] = [...DIRECT_INTENTS];
    for (const cat of serviceCategories) {
      for (const item of cat.items) {
        items.push({
          label: item.title,
          hint: item.description,
          href: `/servizi/${cat.id}/${slugifyService(item.title)}`,
          category: cat.title,
        });
      }
    }
    return items;
  }, []);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const seen = new Set<string>();
    const matches: QuickAction[] = [];
    for (const entry of allServices) {
      const hay = `${entry.label} ${entry.hint} ${entry.category}`.toLowerCase();
      if (hay.includes(q) && !seen.has(entry.label.toLowerCase())) {
        seen.add(entry.label.toLowerCase());
        matches.push(entry);
        if (matches.length >= 6) break;
      }
    }
    return matches;
  }, [allServices, query]);

  return (
    <section
      aria-label="Ricerca rapida per bisogno"
      className="border-b border-[var(--ink)]/12 bg-[var(--paper)] py-12 md:py-14"
    >
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.35fr] lg:items-end">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#5E0ED7]">
              Dimmi cosa ti serve
            </p>
            <h2
              className="display-type mt-2 text-[var(--ink)]"
              style={{ fontSize: "clamp(1.75rem, 3.6vw, 2.75rem)" }}
            >
              Che pratica devi sbrigare oggi?
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--ink)]/65">
              Scrivi qui quello che stai cercando oppure clicca una delle richieste più frequenti in negozio.
            </p>
          </div>

          <div className="relative">
            <label htmlFor="quick-intent-search" className="sr-only">
              Cerca un servizio o una pratica
            </label>
            <div className="flex border border-[var(--ink)]/25 bg-white transition-colors focus-within:border-[#5E0ED7]">
              <span className="flex items-center pl-4 text-[var(--ink)]/45" aria-hidden="true">
                <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none">
                  <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.6" />
                  <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </span>
              <input
                id="quick-intent-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Es. SPID, PagoPA, bolletta Enel, pacco BRT, deposito valigie..."
                className="w-full bg-transparent px-3.5 py-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink)]/40 focus:outline-none"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="px-4 text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink)]/50 hover:text-[var(--ink)]"
                >
                  Pulisci
                </button>
              ) : null}
            </div>

            {query.trim() ? (
              <div className="mt-2 border border-[var(--ink)]/15 bg-white">
                {searchResults.length > 0 ? (
                  <ul className="divide-y divide-[var(--ink)]/10">
                    {searchResults.map((item) => (
                      <li key={`${item.href}-${item.label}`}>
                        <Link
                          href={item.href}
                          className="flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-[var(--paper)]/60"
                        >
                          <div>
                            <p className="text-sm font-bold text-[var(--ink)]">{item.label}</p>
                            <p className="text-xs text-[var(--ink)]/60">{item.hint}</p>
                          </div>
                          <span className="shrink-0 text-[10px] font-bold uppercase tracking-[0.18em] text-[#5E0ED7]">
                            {item.category} →
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-sm">
                    <span className="text-[var(--ink)]/65">
                      Nessun risultato diretto per &ldquo;{query.trim()}&rdquo;.
                    </span>
                    <Link
                      href="/contatti"
                      className="text-xs font-bold uppercase tracking-[0.16em] text-[#5E0ED7] hover:underline"
                    >
                      Chiedi in agenzia →
                    </Link>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {DIRECT_INTENTS.map((intent) => (
            <Link
              key={intent.label}
              href={intent.href}
              className="group flex flex-col justify-between border border-[var(--ink)]/12 bg-white p-4 transition-colors duration-200 hover:border-[#5E0ED7] hover:bg-[#5E0ED7] hover:text-white"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-sm font-bold leading-snug">{intent.label}</span>
                <span
                  aria-hidden="true"
                  className="text-xs opacity-40 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:opacity-100"
                >
                  →
                </span>
              </div>
              <span className="mt-2 text-[11px] font-medium text-[var(--ink)]/55 transition-colors group-hover:text-white/80">
                {intent.hint}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
