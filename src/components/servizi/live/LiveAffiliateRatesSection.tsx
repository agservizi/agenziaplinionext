"use client";

import { useEffect, useState } from "react";

type RateEntry = {
  label?: string;
  name?: string;
  title?: string;
  category?: string;
  rate?: string | number;
  amount?: string | number;
  commission?: string | number;
  unit?: string;
};

function normalizeRates(raw: unknown): RateEntry[] {
  if (!raw || typeof raw !== "object") return [];
  if (Array.isArray(raw)) return raw as RateEntry[];
  const obj = raw as Record<string, unknown>;
  for (const key of ["rates", "items", "categories", "data", "opportunities"]) {
    if (Array.isArray(obj[key])) return obj[key] as RateEntry[];
  }
  return Object.entries(obj)
    .filter(([, val]) => typeof val === "string" || typeof val === "number")
    .map(([key, val]) => ({
      label: key.replace(/_/g, " "),
      rate: val as string | number,
    }));
}

export default function LiveAffiliateRatesSection() {
  const [rates, setRates] = useState<RateEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/public/affiliate-rates")
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (res?.success && res.data) {
          setRates(normalizeRates(res.data));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (!loading && rates.length === 0) return null;

  return (
    <section className="border-t border-[var(--ink)]/12 bg-[var(--paper)] py-14">
      <div className="mx-auto max-w-[1400px] px-6 sm:px-10">
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#5E0ED7]">
          Compensi Live Gestiio
        </p>
        <h2 className="display-type mt-2 text-2xl text-[var(--ink)] sm:text-3xl">
          Opportunità e listino affiliati
        </h2>

        {loading ? (
          <p className="mt-4 text-sm text-[var(--ink)]/60">Caricamento listino affiliati...</p>
        ) : (
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {rates.slice(0, 9).map((item, idx) => (
              <div key={idx} className="border border-[var(--ink)]/15 bg-white p-5">
                {item.category ? (
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#5E0ED7]">
                    {item.category}
                  </p>
                ) : null}
                <p className="mt-1 text-base font-bold capitalize text-[var(--ink)]">
                  {item.title || item.name || item.label || "Servizio Partner"}
                </p>
                <p className="mt-2 text-sm font-bold text-[#5E0ED7]">
                  {item.rate ?? item.commission ?? item.amount ?? "Su convenzione"}
                  {item.unit ? ` ${item.unit}` : ""}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
