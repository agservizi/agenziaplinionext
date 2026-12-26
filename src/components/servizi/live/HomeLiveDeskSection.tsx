"use client";

import { useState } from "react";
import Container from "@/components/Container";
import { LiveTiConvieneWidget } from "@/components/servizi/live/LiveTiConvieneSection";
import { LiveBrtTrackingWidget } from "@/components/servizi/live/LiveBrtTrackingSection";
import { LivePaymentVerifyWidget } from "@/components/servizi/live/LivePaymentVerifySection";

export default function HomeLiveDeskSection() {
  const [tab, setTab] = useState<"energia" | "brt" | "pagamenti">("energia");

  return (
    <section className="border-t border-[var(--ink)]/12 bg-[var(--paper)] py-20 md:py-24">
      <Container>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#5E0ED7]">
              Sportello Live · Collegato a Gestiio
            </p>
            <h2
              className="display-type mt-2 text-[var(--ink)]"
              style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)" }}
            >
              Fai una verifica al volo.
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "energia", label: "Controlla Bolletta" },
                { id: "brt", label: "Tracking BRT" },
                { id: "pagamenti", label: "Verifica Ricevuta" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`border px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] transition ${
                  tab === item.id
                    ? "border-[#5E0ED7] bg-[#5E0ED7] text-white"
                    : "border-[var(--ink)]/20 bg-white text-[var(--ink)] hover:border-[var(--ink)]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {tab === "energia" ? <LiveTiConvieneWidget compact /> : null}
        {tab === "brt" ? <LiveBrtTrackingWidget /> : null}
        {tab === "pagamenti" ? <LivePaymentVerifyWidget /> : null}
      </Container>
    </section>
  );
}
