"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";

type Verdict = {
  code: string;
  label: string;
  risparmio_euro: number | null;
  risparmio_pct: number | null;
};

type OfferRow = {
  offerta_id: number;
  gestore_nome: string;
  nome: string;
  commodity: string;
  stima_anno: number | null;
  stima_mese: number | null;
  risparmio_euro: number | null;
  risparmio_pct: number | null;
  composizione: string | null;
  verdetto: Verdict;
};

type CatalogOffer = {
  id: number;
  nome: string;
  commodity: string;
  gestore_nome?: string | null;
  descrizione?: string | null;
};

function formatEuro(v: number | null | undefined): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return "n/d";
  return `${v.toLocaleString("it-IT", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} €`;
}

export function LiveTiConvieneWidget({ compact = false }: { compact?: boolean }) {
  const [commodity, setCommodity] = useState<"luce" | "gas" | "dual">("luce");
  const [kwhAnno, setKwhAnno] = useState("2700");
  const [smcAnno, setSmcAnno] = useState("900");
  const [potenzaKw, setPotenzaKw] = useState("3");
  const [spesaAttuale, setSpesaAttuale] = useState("1200");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [verdetto, setVerdetto] = useState<Verdict | null>(null);
  const [ranking, setRanking] = useState<OfferRow[]>([]);

  const showLuce = commodity === "luce" || commodity === "dual";
  const showGas = commodity === "gas" || commodity === "dual";

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/public/ti-conviene", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          commodity,
          kwh_anno: showLuce ? Number(kwhAnno || 0) : 0,
          smc_anno: showGas ? Number(smcAnno || 0) : 0,
          potenza_kw: showLuce ? Number(potenzaKw || 3) : 3,
          spesa_annua_attuale: spesaAttuale.trim() ? Number(spesaAttuale) : undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || "Calcolo non disponibile.");
      }
      setVerdetto(data.verdetto ?? null);
      setRanking(Array.isArray(data.ranking) ? data.ranking : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Errore nel calcolo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="border border-[var(--ink)]/15 bg-white p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--ink)]/10 pb-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#5E0ED7]">
            Motore Live Gestiio · Ti Conviene?
          </p>
          <h3 className="mt-1 text-xl font-bold uppercase tracking-[0.04em] text-[var(--ink)]">
            Controlla se stai pagando troppo
          </h3>
        </div>
        <div className="flex gap-1.5">
          {(
            [
              { id: "luce", label: "Luce" },
              { id: "gas", label: "Gas" },
              { id: "dual", label: "Luce + Gas" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCommodity(tab.id)}
              className={`border px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] transition ${
                commodity === tab.id
                  ? "border-[#5E0ED7] bg-[#5E0ED7] text-white"
                  : "border-[var(--ink)]/20 bg-[var(--paper)] text-[var(--ink)] hover:border-[var(--ink)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={onSubmit} className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {showLuce ? (
          <label className="block">
            <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--ink)]/60">
              Consumo Luce (kWh/anno)
            </span>
            <input
              type="number"
              min={1}
              step="any"
              required
              value={kwhAnno}
              onChange={(e) => setKwhAnno(e.target.value)}
              className="w-full border border-[var(--ink)]/25 bg-[var(--paper)] px-3 py-2.5 text-sm font-medium focus:border-[#5E0ED7] focus:outline-none"
            />
          </label>
        ) : null}

        {showGas ? (
          <label className="block">
            <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--ink)]/60">
              Consumo Gas (Smc/anno)
            </span>
            <input
              type="number"
              min={1}
              step="any"
              required
              value={smcAnno}
              onChange={(e) => setSmcAnno(e.target.value)}
              className="w-full border border-[var(--ink)]/25 bg-[var(--paper)] px-3 py-2.5 text-sm font-medium focus:border-[#5E0ED7] focus:outline-none"
            />
          </label>
        ) : null}

        {showLuce ? (
          <label className="block">
            <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--ink)]/60">
              Potenza (kW)
            </span>
            <input
              type="number"
              min={0.5}
              max={30}
              step="0.5"
              value={potenzaKw}
              onChange={(e) => setPotenzaKw(e.target.value)}
              className="w-full border border-[var(--ink)]/25 bg-[var(--paper)] px-3 py-2.5 text-sm font-medium focus:border-[#5E0ED7] focus:outline-none"
            />
          </label>
        ) : null}

        <label className="block">
          <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--ink)]/60">
            Spesa annua attuale (€)
          </span>
          <input
            type="number"
            min={0}
            step="any"
            value={spesaAttuale}
            onChange={(e) => setSpesaAttuale(e.target.value)}
            placeholder="Es. 1200"
            className="w-full border border-[var(--ink)]/25 bg-[var(--paper)] px-3 py-2.5 text-sm font-medium focus:border-[#5E0ED7] focus:outline-none"
          />
        </label>

        <div className="flex items-end">
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[var(--ink)] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[#5E0ED7] disabled:opacity-60"
          >
            {loading ? "Calcolo..." : "Calcola risparmio"}
          </button>
        </div>
      </form>

      {error ? (
        <p className="mt-4 border border-red-300 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
          {error}
        </p>
      ) : null}

      {verdetto ? (
        <div className="mt-5 space-y-3 border-t border-[var(--ink)]/10 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border border-[#5E0ED7]/30 bg-[#5E0ED7]/5 px-4 py-3">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#5E0ED7]">
              Verdetto: {verdetto.label}
            </span>
            {verdetto.risparmio_euro !== null ? (
              <span className="text-sm font-bold text-[var(--ink)]">
                {verdetto.risparmio_euro >= 0 ? "Risparmio stimato: " : "Differenza: "}
                {formatEuro(Math.abs(verdetto.risparmio_euro))}/anno
                {verdetto.risparmio_pct !== null ? ` (${verdetto.risparmio_pct}%)` : ""}
              </span>
            ) : null}
          </div>

          <div className={`grid gap-3 ${compact ? "md:grid-cols-3" : "md:grid-cols-2 lg:grid-cols-3"}`}>
            {ranking.slice(0, compact ? 3 : 5).map((offer, i) => (
              <div
                key={`${offer.offerta_id}-${i}`}
                className="flex flex-col justify-between border border-[var(--ink)]/15 bg-[var(--paper)] p-4"
              >
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#5E0ED7]">
                    {i === 0 ? "Migliore scelta · " : ""}
                    {offer.gestore_nome}
                  </p>
                  <p className="mt-1 text-sm font-bold text-[var(--ink)]">{offer.nome}</p>
                  {offer.composizione ? (
                    <p className="mt-1 text-xs text-[var(--ink)]/65">{offer.composizione}</p>
                  ) : null}
                </div>
                <div className="mt-4 flex items-baseline justify-between border-t border-[var(--ink)]/10 pt-3">
                  <span className="text-base font-bold text-[var(--ink)]">
                    {formatEuro(offer.stima_mese)}/mese
                  </span>
                  <span className="text-xs text-[var(--ink)]/65">
                    {formatEuro(offer.stima_anno)}/anno
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-1">
            <Link
              href="/prenota?service=Consulenza%20energia"
              className="inline-flex items-center bg-[#5E0ED7] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-white hover:bg-[#4c0ab3]"
            >
              Attiva o verifica in sede →
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function LiveTiConvieneSection() {
  const [offers, setOffers] = useState<CatalogOffer[]>([]);
  const [gestoriCount, setGestoriCount] = useState(0);

  useEffect(() => {
    fetch("/api/public/catalog/energia")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.success) {
          setOffers(Array.isArray(d.offerte) ? d.offerte : []);
          setGestoriCount(Array.isArray(d.gestori) ? d.gestori.length : 0);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <section className="border-b border-[var(--ink)]/10 bg-[var(--paper)] py-14">
      <div className="mx-auto max-w-[1400px] space-y-8 px-6 sm:px-10">
        <LiveTiConvieneWidget />

        {offers.length > 0 ? (
          <div>
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--ink)]/65">
                Catalogo live da Gestiio · {gestoriCount} gestori attivi
              </p>
              <span className="text-xs text-[var(--ink)]/60">
                {offers.length} offerte energia disponibili in agenzia
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {offers.slice(0, 6).map((o) => (
                <div key={o.id} className="border border-[var(--ink)]/12 bg-white p-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#5E0ED7]">
                    {o.gestore_nome || "Gestore"} · {o.commodity}
                  </p>
                  <p className="mt-1 text-sm font-bold text-[var(--ink)]">{o.nome}</p>
                  {o.descrizione ? (
                    <p className="mt-1 line-clamp-2 text-xs text-[var(--ink)]/65">
                      {o.descrizione}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
