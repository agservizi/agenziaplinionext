"use client";

import { useMemo, useState } from "react";
import { Link } from "next-view-transitions";
import Container from "./Container";
import { company } from "@/lib/site-data";
import { type AffiliateStore, fullStoreAddress, storeSlug } from "@/lib/store-locator";

export default function ReteAffiliatiContent({
  initialStores,
}: {
  initialStores: AffiliateStore[];
}) {
  const [query, setQuery] = useState("");
  const [selectedProv, setSelectedProv] = useState("");

  const provinces = useMemo(() => {
    const set = new Set<string>();
    for (const s of initialStores) {
      if (s.provincia) set.add(s.provincia.toUpperCase());
    }
    return Array.from(set).sort();
  }, [initialStores]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialStores.filter((s) => {
      if (selectedProv && s.provincia.toUpperCase() !== selectedProv) return false;
      if (!q) return true;
      const hay = `${s.nome} ${s.citta} ${s.provincia} ${s.cap} ${s.indirizzo}`.toLowerCase();
      return hay.includes(q);
    });
  }, [initialStores, query, selectedProv]);

  const affiliateSignupUrl = "https://landing-gestiio.agenziaplinio.it/registrati";
  const affiliateWaUrl = `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(
    "Ciao! Vorrei ricevere informazioni per diventare Punto Affiliato / collaborare con AG Servizi."
  )}`;

  return (
    <main className="bg-[var(--paper)] text-[var(--ink)]">
      {/* Hero */}
      <section className="border-b border-[var(--ink)]/10 pt-28 pb-16 md:pt-36 md:pb-20">
        <Container>
          <div className="max-w-3xl">
            <span className="inline-block border border-[#5E0ED7]/30 bg-[#5E0ED7]/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-[#5E0ED7]">
              Rete Affiliati &amp; Collaborazioni
            </span>
            <h1 className="display-type mt-4 text-[clamp(2.4rem,6vw,4.5rem)] leading-[0.95]">
              I nostri Punti Partner sul territorio.
            </h1>
            <p className="mt-5 text-base text-[var(--ink)]/70 md:text-lg">
              Trova il punto AG Servizi o partner autorizzato più vicino per pratiche Energia, Telefonia,
              SPID, SEND, CAF/Patronato e spedizioni, oppure entra nella nostra rete.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={affiliateSignupUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#5E0ED7] px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[var(--ink)]"
              >
                Registrati come Affiliato
              </a>
              <a
                href="#diventa-affiliato"
                className="inline-flex items-center gap-2 bg-[var(--ink)] px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[#5E0ED7]"
              >
                Scopri i vantaggi
              </a>
              <a
                href={affiliateWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[var(--ink)]/20 px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[var(--ink)] transition hover:border-[#5E0ED7] hover:text-[#5E0ED7]"
              >
                Scrivici su WhatsApp
              </a>
            </div>
          </div>
        </Container>
      </section>

      {/* Store Locator */}
      <section className="py-14 md:py-20">
        <Container>
          <div className="mb-10 flex flex-col gap-4 border border-[var(--ink)]/10 bg-white/60 p-5 md:flex-row md:items-center md:justify-between">
            <div className="flex-1">
              <label htmlFor="store-search" className="sr-only">
                Cerca punto affiliato per città, CAP o nome
              </label>
              <input
                id="store-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cerca per città, CAP, indirizzo o nome punto vendita..."
                className="w-full border border-[var(--ink)]/15 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#5E0ED7]"
              />
            </div>
            {provinces.length > 0 && (
              <div className="md:w-56">
                <select
                  aria-label="Filtra per provincia"
                  value={selectedProv}
                  onChange={(e) => setSelectedProv(e.target.value)}
                  className="w-full border border-[var(--ink)]/15 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#5E0ED7]"
                >
                  <option value="">Tutte le province ({initialStores.length})</option>
                  {provinces.map((p) => (
                    <option key={p} value={p}>
                      Provincia {p}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {filtered.length === 0 ? (
            <div className="border border-dashed border-[var(--ink)]/20 p-12 text-center">
              <p className="text-base font-semibold">Nessun punto vendita trovato con i filtri selezionati.</p>
              <p className="mt-2 text-sm text-[var(--ink)]/60">
                Prova a rimuovere i filtri oppure contattaci per trovare lo sportello più vicino.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((store) => {
                const detailHref = `/rete-affiliati/${storeSlug(store)}`;
                const fullAddress = fullStoreAddress(store);
                const mapsHref =
                  store.google_maps_url ||
                  (fullAddress
                    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`
                    : "");

                return (
                  <article
                    key={store.id}
                    className="flex flex-col justify-between border border-[var(--ink)]/12 bg-white p-6 transition hover:border-[#5E0ED7]/50"
                  >
                    <div>
                      {store.photo_url && (
                        <Link href={detailHref} className="mb-4 block overflow-hidden border border-[var(--ink)]/10">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={store.photo_url}
                            alt={store.nome}
                            className="h-44 w-full object-cover transition duration-300 hover:scale-[1.02]"
                            loading="lazy"
                          />
                        </Link>
                      )}
                      <div className="flex items-start justify-between gap-2">
                        <span className="border border-[#5E0ED7]/25 bg-[#5E0ED7]/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#5E0ED7]">
                          Punto Autorizzato
                        </span>
                        {store.provincia && (
                          <span className="text-xs font-bold uppercase text-[var(--ink)]/50">
                            {store.provincia}
                          </span>
                        )}
                      </div>
                      <h2 className="mt-3 text-lg font-bold leading-snug">
                        <Link href={detailHref} className="hover:text-[#5E0ED7]">
                          {store.nome}
                        </Link>
                      </h2>
                      <p className="mt-2 text-sm text-[var(--ink)]/70">
                        {fullAddress || "Indirizzo in aggiornamento"}
                      </p>

                      <div className="mt-4 space-y-1 text-xs text-[var(--ink)]/75">
                        {store.telefono && (
                          <div>
                            Tel:{" "}
                            <a href={`tel:${store.telefono}`} className="font-semibold hover:text-[#5E0ED7]">
                              {store.telefono}
                            </a>
                          </div>
                        )}
                        {store.email && (
                          <div>
                            Email:{" "}
                            <a href={`mailto:${store.email}`} className="font-semibold hover:text-[#5E0ED7]">
                              {store.email}
                            </a>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-2 border-t border-[var(--ink)]/10 pt-4">
                      <Link
                        href={detailHref}
                        className="inline-flex flex-1 items-center justify-center bg-[#5E0ED7] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-white transition hover:bg-[var(--ink)]"
                      >
                        Apri scheda
                      </Link>
                      {mapsHref && (
                        <a
                          href={mapsHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center bg-[var(--ink)] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-white transition hover:bg-[#5E0ED7]"
                        >
                          Maps
                        </a>
                      )}
                      {store.telefono && (
                        <a
                          href={`tel:${store.telefono}`}
                          className="inline-flex items-center justify-center border border-[var(--ink)]/20 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink)] transition hover:border-[#5E0ED7] hover:text-[#5E0ED7]"
                        >
                          Chiama
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </Container>
      </section>

      {/* Diventa Affiliato */}
      <section id="diventa-affiliato" className="border-t border-[var(--ink)]/10 bg-white py-16 md:py-24">
        <Container>
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#5E0ED7]">
                Espandi la tua attività
              </span>
              <h2 className="display-type mt-3 text-[clamp(2rem,4.5vw,3.2rem)] leading-tight">
                Apri un Punto Affiliato AG Servizi.
              </h2>
              <p className="mt-4 text-sm text-[var(--ink)]/70 md:text-base">
                Integra nella tua tabaccheria, edicola, agenzia o ufficio tutti i nostri servizi ad alta
                marginalità con gestionale dedicato, supporto backoffice e formazione continua.
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {[
                  "Contratti Energia & Gas multi-gestore",
                  "Telefonia Fibra & Mobile",
                  "Attivazione & Rinnovo SPID / PEC",
                  "Pratiche SEND, CAF & Visure",
                  "Spedizioni BRT & Locker Point",
                  "Gestionale Gestiio & Liquidazioni trasparenti",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-2 text-sm font-medium">
                    <span className="h-2 w-2 shrink-0 bg-[#5E0ED7]" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="border border-[var(--ink)]/15 bg-[var(--paper)] p-7 lg:col-span-5">
              <h3 className="text-lg font-bold">Richiedi informazioni per collaborare</h3>
              <p className="mt-2 text-sm text-[var(--ink)]/70">
                Parla direttamente con il nostro team commerciale senza intermediari.
              </p>
              <div className="mt-6 flex flex-col gap-3">
                <a
                  href={affiliateSignupUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center bg-[#5E0ED7] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[var(--ink)]"
                >
                  Registrati ora su Gestiio
                </a>
                <a
                  href={affiliateWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center bg-[var(--ink)] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[#5E0ED7]"
                >
                  Candidati via WhatsApp
                </a>
                <Link
                  href="/contatti"
                  className="inline-flex items-center justify-center border border-[var(--ink)]/20 px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[var(--ink)] transition hover:border-[#5E0ED7] hover:text-[#5E0ED7]"
                >
                  Vai al form contatti
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}
