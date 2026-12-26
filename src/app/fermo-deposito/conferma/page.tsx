"use client";

/**
 * Callers: LockerPointBookingForm success redirect.
 * User: "ci sono pagine come /fermo-deposito non ancora convertite in brutal editorial al 100%"
 */
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import Container from "@/components/Container";
import ReviewInvite from "@/components/ReviewInvite";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function ConfermaContent() {
  const searchParams = useSearchParams();
  const code = searchParams.get("code") ?? "";
  const pickupUrl = searchParams.get("pickupUrl") ?? "";
  const date = searchParams.get("date") ?? "";
  const dailyRate = searchParams.get("dailyRate");
  const reduced = useReducedMotion();

  const rateLabel =
    dailyRate != null && dailyRate !== ""
      ? Number(dailyRate).toFixed(2).replace(".", ",")
      : "0,50";

  return (
    <main className="bg-[var(--paper)] text-[var(--ink)]">
      <div className="flex min-h-[70vh] items-center py-32">
        <Container className="text-center">
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE }}
            className="mx-auto max-w-lg space-y-6"
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#5E0ED7]">
              Conferma
            </p>
            <h1 className="display-type text-4xl text-[var(--ink)] md:text-5xl">
              Prenotazione confermata
            </h1>
            <p className="text-sm leading-relaxed text-[var(--ink)]/65">
              Il fermo deposito è registrato. Conserva il codice qui sotto: ti
              servirà per il ritiro in agenzia.
            </p>

            {code && (
              <div className="border border-[var(--ink)]/15 bg-white p-8">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--ink)]/45">
                  Codice Locker Point
                </p>
                <p className="mt-3 text-4xl font-extrabold tracking-wider text-[#5E0ED7] sm:text-5xl">
                  {code}
                </p>
                {date && (
                  <p className="mt-4 text-sm text-[var(--ink)]/55">
                    Ritiro previsto:{" "}
                    <span className="font-medium text-[var(--ink)]">
                      {new Date(date + "T12:00:00").toLocaleDateString("it-IT", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </span>
                  </p>
                )}
                <p className="mt-2 text-sm text-[var(--ink)]/55">
                  Tariffa: &euro;{rateLabel} / giorno per pacco
                </p>
              </div>
            )}

            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
              {pickupUrl && (
                <a
                  href={pickupUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="brutal-cta-ink inline-flex bg-[var(--ink)] px-5 py-3 text-sm font-bold uppercase tracking-[0.18em] text-white transition hover:bg-[#5E0ED7]"
                >
                  Apri pagina ritiro
                </a>
              )}
              <Link
                href={`/fermo-deposito/pacco/${encodeURIComponent(code)}`}
                className="brutal-cta-ink inline-flex bg-[var(--ink)] px-5 py-3 text-sm font-bold uppercase tracking-[0.18em] text-white transition hover:bg-[#5E0ED7]"
              >
                Dettaglio
              </Link>
              <Link
                href="/fermo-deposito"
                className="inline-flex border border-[var(--ink)]/20 bg-white px-5 py-3 text-sm font-bold uppercase tracking-[0.18em] text-[var(--ink)] transition hover:border-[#5E0ED7] hover:text-[#5E0ED7]"
              >
                Nuova prenotazione
              </Link>
            </div>

            <ReviewInvite tone="light" className="mx-auto max-w-sm" />

            <p className="text-xs text-[var(--ink)]/40">
              Via Plinio il Vecchio 72 · Castellammare di Stabia
            </p>
          </motion.div>
        </Container>
      </div>
    </main>
  );
}

export default function ConfermaPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center bg-[var(--paper)]">
          <p className="text-sm text-[var(--ink)]/45">Caricamento...</p>
        </div>
      }
    >
      <ConfermaContent />
    </Suspense>
  );
}
