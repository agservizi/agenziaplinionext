"use client";

/**
 * Callers: deposito booking success redirect.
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
  const reduced = useReducedMotion();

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
              La tua prenotazione per il deposito bagagli è stata registrata.
              Conserva il codice qui sotto.
            </p>

            {code && (
              <div className="border border-[var(--ink)]/15 bg-white p-8">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--ink)]/45">
                  Codice deposito
                </p>
                <p className="mt-3 text-4xl font-extrabold tracking-wider text-[#5E0ED7] sm:text-5xl">
                  {code}
                </p>
              </div>
            )}

            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
              {code && (
                <Link
                  href={`/deposito-bagagli/deposito/${encodeURIComponent(code)}`}
                  className="brutal-cta-ink inline-flex bg-[var(--ink)] px-5 py-3 text-sm font-bold uppercase tracking-[0.18em] text-white transition hover:bg-[#5E0ED7]"
                >
                  Vedi i dettagli
                </Link>
              )}
              <Link
                href="/deposito-bagagli/i-miei-depositi"
                className="inline-flex border border-[var(--ink)]/20 bg-white px-5 py-3 text-sm font-bold uppercase tracking-[0.18em] text-[var(--ink)] transition hover:border-[#5E0ED7] hover:text-[#5E0ED7]"
              >
                I miei depositi
              </Link>
            </div>

            <ReviewInvite tone="light" className="mx-auto max-w-sm" />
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
