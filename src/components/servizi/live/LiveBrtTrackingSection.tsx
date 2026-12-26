"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

type ShipmentResult = {
  tracking?: string | null;
  numero_spedizione?: string | null;
  stato?: string | null;
  status?: string | null;
  destinatario_nome?: string | null;
  destinatario_citta?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  [key: string]: unknown;
};

export function LiveBrtTrackingWidget() {
  const [tracking, setTracking] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [shipment, setShipment] = useState<ShipmentResult | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const q = tracking.trim();
    if (!q) return;
    setError("");
    setShipment(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/public/brt/track?tracking=${encodeURIComponent(q)}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.shipment) {
        throw new Error(data?.message || "Spedizione non trovata.");
      }
      setShipment(data.shipment as ShipmentResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Errore durante il tracking.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="border border-[var(--ink)]/15 bg-white p-6 sm:p-8">
      <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#5E0ED7]">
        Tracking Live Gestiio · BRT
      </p>
      <h3 className="mt-1 text-xl font-bold uppercase tracking-[0.04em] text-[var(--ink)]">
        Controlla la tua spedizione
      </h3>
      <p className="mt-1 text-xs text-[var(--ink)]/65">
        Inserisci il numero spedizione o codice tracking ricevuto in agenzia.
      </p>

      <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          required
          value={tracking}
          onChange={(e) => setTracking(e.target.value)}
          placeholder="Es. 123456789012 o UUID spedizione"
          className="flex-1 border border-[var(--ink)]/25 bg-[var(--paper)] px-3 py-2.5 text-sm font-medium focus:border-[#5E0ED7] focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-[var(--ink)] px-6 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[#5E0ED7] disabled:opacity-60"
        >
          {loading ? "Ricerca..." : "Traccia pacco"}
        </button>
      </form>

      {error ? (
        <p className="mt-4 border border-red-300 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
          {error}
        </p>
      ) : null}

      {shipment ? (
        <div className="mt-4 grid gap-3 border border-[var(--ink)]/15 bg-[var(--paper)] p-4 sm:grid-cols-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--ink)]/55">
              Stato attuale
            </p>
            <p className="mt-1 text-sm font-bold text-[#5E0ED7]">
              {String(shipment.stato || shipment.status || "In lavorazione")}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--ink)]/55">
              Codice / Numero
            </p>
            <p className="mt-1 text-sm font-bold text-[var(--ink)]">
              {String(shipment.tracking || shipment.numero_spedizione || tracking)}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--ink)]/55">
              Destinatario
            </p>
            <p className="mt-1 text-sm font-semibold text-[var(--ink)]">
              {[shipment.destinatario_nome, shipment.destinatario_citta].filter(Boolean).join(" · ") ||
                "Spedizione registrata"}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function LiveBrtTrackingSection() {
  return (
    <section className="border-b border-[var(--ink)]/10 bg-[var(--paper)] py-14">
      <div className="mx-auto max-w-[1400px] space-y-6 px-6 sm:px-10">
        <LiveBrtTrackingWidget />
        <div className="grid gap-3 md:grid-cols-3">
          {[
            {
              tag: "API Live · Disponibilità",
              title: "Deposito Bagagli",
              desc: "Controlla posti liberi in tempo reale e prenota dal telefono.",
              href: "/deposito-bagagli",
            },
            {
              tag: "API Live · Locker Point",
              title: "Fermo Deposito Pacchi",
              desc: "Tariffa giornaliera e ritiro comodo in Via Plinio 72.",
              href: "/fermo-deposito",
            },
            {
              tag: "API Live · SEND",
              title: "Invio Pratiche SEND",
              desc: "Calcola il prezzo e invia documenti digitalmente.",
              href: "/send",
            },
          ].map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className="group border border-[var(--ink)]/15 bg-white p-5 transition hover:border-[#5E0ED7]"
            >
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#5E0ED7]">
                {card.tag}
              </p>
              <p className="mt-1.5 text-base font-bold text-[var(--ink)] group-hover:text-[#5E0ED7]">
                {card.title} →
              </p>
              <p className="mt-1 text-xs text-[var(--ink)]/65">{card.desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
