"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type TelefoniaOffer = {
  id: number;
  nome: string;
  gestore_nome?: string | null;
  tipo_contratto_nome?: string | null;
  prezzo_mese?: number | null;
  descrizione?: string | null;
};

export default function LiveTelefoniaCatalogSection() {
  const [offerte, setOfferte] = useState<TelefoniaOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "mobile" | "fibra">("all");

  useEffect(() => {
    fetch("/api/public/catalog/telefonia")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.success && Array.isArray(d.offerte)) {
          setOfferte(d.offerte);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    if (filter === "all") return offerte;
    return offerte.filter((o) => {
      const hay = `${o.nome} ${o.tipo_contratto_nome || ""} ${o.descrizione || ""}`.toLowerCase();
      if (filter === "fibra") return /fibra|ftth|fttc|fwa|casa|fisso/.test(hay);
      return !/fibra|ftth|fttc|fwa|casa|fisso/.test(hay) || /mobile|sim|giga/.test(hay);
    });
  }, [offerte, filter]);

  if (!loading && offerte.length === 0) return null;

  return (
    <section className="border-b border-[var(--ink)]/10 bg-[var(--paper)] py-14">
      <div className="mx-auto max-w-[1400px] px-6 sm:px-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#5E0ED7]">
              Listino Live Gestiio
            </p>
            <h3 className="mt-1 text-2xl font-bold uppercase tracking-[0.04em] text-[var(--ink)]">
              Offerte Telefonia Attive Oggi
            </h3>
          </div>
          <div className="flex gap-1.5">
            {(
              [
                { id: "all", label: "Tutte" },
                { id: "mobile", label: "Mobile / SIM" },
                { id: "fibra", label: "Fibra Casa" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`border px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] transition ${
                  filter === item.id
                    ? "border-[#5E0ED7] bg-[#5E0ED7] text-white"
                    : "border-[var(--ink)]/20 bg-white text-[var(--ink)] hover:border-[var(--ink)]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-[var(--ink)]/60">Caricamento offerte telefonia in corso...</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.slice(0, 9).map((o) => (
              <div
                key={o.id}
                className="flex flex-col justify-between border border-[var(--ink)]/15 bg-white p-5"
              >
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#5E0ED7]">
                    {o.gestore_nome || "Operatore"}
                    {o.tipo_contratto_nome ? ` · ${o.tipo_contratto_nome}` : ""}
                  </p>
                  <p className="mt-1.5 text-base font-bold text-[var(--ink)]">{o.nome}</p>
                  {o.descrizione ? (
                    <p className="mt-1.5 line-clamp-2 text-xs text-[var(--ink)]/65">
                      {o.descrizione}
                    </p>
                  ) : null}
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-[var(--ink)]/10 pt-3">
                  <span className="text-sm font-bold text-[var(--ink)]">
                    {typeof o.prezzo_mese === "number" && o.prezzo_mese > 0
                      ? `${o.prezzo_mese.toFixed(2).replace(".", ",")} €/mese`
                      : "In sede"}
                  </span>
                  <Link
                    href="/prenota?service=Consulenza%20telefonia"
                    className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#5E0ED7] hover:underline"
                  >
                    Attiva →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
