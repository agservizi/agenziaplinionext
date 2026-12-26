"use client";

import { useState, type FormEvent } from "react";

type Verdict = {
  code: string;
  label: string;
  risparmio_euro: number | null;
  risparmio_pct: number | null;
};

type TiConvieneOfferRow = {
  offerta_id: number;
  gestore_nome: string;
  nome: string;
  commodity: string;
  stima_anno: number | null;
  stima_mese: number | null;
  risparmio_euro: number | null;
  risparmio_pct: number | null;
  honesty: string;
  composizione: string | null;
  verdetto: Verdict;
};

type TiConvieneResponse = {
  success?: boolean;
  verdetto?: Verdict;
  ranking?: TiConvieneOfferRow[];
  message?: string;
};

type InChatTiConvieneCardProps = {
  onCancel: () => void;
  onBookEnergy: (summaryText: string) => void;
};

function formatEuro(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "n/d";
  return `${value.toLocaleString("it-IT", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} €`;
}

function verdictBadgeClasses(code: string): string {
  switch (code) {
    case "molto_conveniente":
      return "border-emerald-700 bg-emerald-50 text-emerald-900";
    case "conveniente":
      return "border-[#5E0ED7] bg-[#5E0ED7]/10 text-[#5E0ED7]";
    case "poco_conveniente":
      return "border-amber-700 bg-amber-50 text-amber-900";
    case "non_conveniente":
      return "border-red-700 bg-red-50 text-red-900";
    default:
      return "border-[var(--ink)]/25 bg-[var(--paper)] text-[var(--ink)]";
  }
}

export default function InChatTiConvieneCard({
  onCancel,
  onBookEnergy,
}: InChatTiConvieneCardProps) {
  const [commodity, setCommodity] = useState<"luce" | "gas" | "dual">("luce");
  const [kwhAnno, setKwhAnno] = useState("2700");
  const [smcAnno, setSmcAnno] = useState("900");
  const [potenzaKw, setPotenzaKw] = useState("3");
  const [spesaAttuale, setSpesaAttuale] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<TiConvieneResponse | null>(null);

  const showLuce = commodity === "luce" || commodity === "dual";
  const showGas = commodity === "gas" || commodity === "dual";

  async function handleCalculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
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
      const data = (await res.json().catch(() => ({}))) as TiConvieneResponse;
      if (!res.ok) {
        throw new Error(data.message || "Impossibile analizzare la bolletta in questo momento.");
      }
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Servizio analisi bolletta temporaneamente non disponibile.",
      );
    } finally {
      setLoading(false);
    }
  }

  const topOffer = result?.ranking?.[0] ?? null;

  return (
    <div className="border border-[#5E0ED7] bg-white p-4 text-[var(--ink)]">
      <div className="flex items-start justify-between gap-2 border-b border-[var(--ink)]/10 pb-2.5">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#5E0ED7]">
            Ti Conviene? · Analisi Bolletta
          </p>
          <p className="mt-0.5 text-xs font-semibold text-[var(--ink)]">
            Confronta le offerte luce e gas attive in agenzia
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="border border-[var(--ink)]/20 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--ink)]/70 hover:bg-[var(--ink)] hover:text-white"
        >
          Chiudi
        </button>
      </div>

      {!result ? (
        <form onSubmit={handleCalculate} className="mt-3 space-y-3">
          <div>
            <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--ink)]/60">
              Fornitura
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: "luce", label: "Solo Luce" },
                  { id: "gas", label: "Solo Gas" },
                  { id: "dual", label: "Luce + Gas" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCommodity(item.id)}
                  className={`border px-2 py-2 text-[11px] font-bold uppercase tracking-[0.08em] transition ${
                    commodity === item.id
                      ? "border-[#5E0ED7] bg-[#5E0ED7] text-white"
                      : "border-[var(--ink)]/25 bg-[var(--paper)] text-[var(--ink)] hover:border-[var(--ink)]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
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
                  placeholder="2700"
                  className="w-full border border-[var(--ink)]/30 bg-[var(--paper)] px-2.5 py-2 text-xs font-medium text-[var(--ink)] focus:border-[#5E0ED7] focus:outline-none"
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
                  placeholder="900"
                  className="w-full border border-[var(--ink)]/30 bg-[var(--paper)] px-2.5 py-2 text-xs font-medium text-[var(--ink)] focus:border-[#5E0ED7] focus:outline-none"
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
                  placeholder="3"
                  className="w-full border border-[var(--ink)]/30 bg-[var(--paper)] px-2.5 py-2 text-xs font-medium text-[var(--ink)] focus:border-[#5E0ED7] focus:outline-none"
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
                placeholder="Opzionale (es. 1200)"
                className="w-full border border-[var(--ink)]/30 bg-[var(--paper)] px-2.5 py-2 text-xs font-medium text-[var(--ink)] focus:border-[#5E0ED7] focus:outline-none"
              />
            </label>
          </div>

          {error ? (
            <p className="border border-red-300 bg-red-50 px-2.5 py-2 text-[11px] font-medium text-red-700">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#5E0ED7] px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[#4c0ab3] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Calcolo in corso..." : "Verifica se ti conviene"}
          </button>
        </form>
      ) : (
        <div className="mt-3 space-y-3">
          {result.verdetto ? (
            <div
              className={`border px-3 py-2.5 text-xs ${verdictBadgeClasses(result.verdetto.code)}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold uppercase tracking-[0.12em]">
                  Verdetto: {result.verdetto.label}
                </span>
                {result.verdetto.risparmio_euro !== null ? (
                  <span className="font-bold">
                    {result.verdetto.risparmio_euro >= 0 ? "-" : "+"}
                    {formatEuro(Math.abs(result.verdetto.risparmio_euro))}/anno
                    {result.verdetto.risparmio_pct !== null
                      ? ` (${result.verdetto.risparmio_pct}%)`
                      : ""}
                  </span>
                ) : null}
              </div>
            </div>
          ) : null}

          {Array.isArray(result.ranking) && result.ranking.length > 0 ? (
            <div className="space-y-2">
              {result.ranking.slice(0, 3).map((offer, idx) => (
                <div
                  key={`${offer.offerta_id}-${idx}`}
                  className="border border-[var(--ink)]/15 bg-[var(--paper)] px-3 py-2 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#5E0ED7]">
                        {idx === 0 ? "Migliore offerta · " : ""}
                        {offer.gestore_nome}
                      </p>
                      <p className="font-semibold text-[var(--ink)]">{offer.nome}</p>
                      {offer.composizione ? (
                        <p className="text-[11px] text-[var(--ink)]/65">{offer.composizione}</p>
                      ) : null}
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold text-[var(--ink)]">
                        {formatEuro(offer.stima_mese)}/mese
                      </p>
                      <p className="text-[11px] text-[var(--ink)]/65">
                        {formatEuro(offer.stima_anno)}/anno
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="border border-[var(--ink)]/15 bg-[var(--paper)] px-3 py-2 text-xs text-[var(--ink)]/75">
              Nessuna offerta attiva trovata per questi parametri.
            </p>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setResult(null)}
              className="border border-[var(--ink)]/25 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-white"
            >
              Nuovo calcolo
            </button>
            <button
              type="button"
              onClick={() => {
                const summary = topOffer
                  ? `Analisi Ti Conviene completata: migliore offerta ${topOffer.gestore_nome} — ${topOffer.nome} (stima ${formatEuro(topOffer.stima_mese)}/mese, ${formatEuro(topOffer.stima_anno)}/anno${
                      result.verdetto?.risparmio_euro != null && result.verdetto.risparmio_euro > 0
                        ? `, risparmio stimato ${formatEuro(result.verdetto.risparmio_euro)}/anno`
                        : ""
                    }).`
                  : "Analisi Ti Conviene completata.";
                onBookEnergy(summary);
              }}
              className="bg-[#5E0ED7] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-white hover:bg-[#4c0ab3]"
            >
              Prenota in sede
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
