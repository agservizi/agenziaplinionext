"use client";

/**
 * Callers: /fermo-deposito page (page.tsx). Form: LockerPointBookingForm.
 * User: "ci sono pagine come /fermo-deposito non ancora convertite in brutal editorial al 100%"
 */
import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import Container from "@/components/Container";
import LockerPointBookingForm from "@/components/LockerPointBookingForm";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function FermoDepositoContent() {
  const searchParams = useSearchParams();
  const initialDate = searchParams.get("date") ?? "";
  const reduced = useReducedMotion();

  return (
    <main className="bg-[var(--paper)] text-[var(--ink)]">
      <div className="pb-24 pt-32">
        <Container className="max-w-5xl space-y-10">
          <motion.header
            initial={reduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE }}
            className="space-y-4 border-b border-[var(--ink)]/15 pb-10"
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#5E0ED7]">
              Locker Point
            </p>
            <h1 className="display-type text-4xl text-[var(--ink)] md:text-5xl">
              Fermo deposito pacchi
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[var(--ink)]/65">
              Prenota online la custodia del tuo pacco presso AG SERVIZI a
              Castellammare di Stabia. Da{" "}
              <span className="font-semibold text-[var(--ink)]">&euro;0,50 al giorno</span>
              . Ritiri quando vuoi, negli orari di apertura.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="#prenota-fermo"
                className="brutal-cta-ink inline-flex bg-[var(--ink)] px-5 py-3 text-sm font-bold uppercase tracking-[0.18em] text-white transition hover:bg-[#5E0ED7]"
              >
                Prenota ora
              </a>
              <Link
                href="/deposito-bagagli"
                className="inline-flex border border-[var(--ink)]/20 bg-white px-5 py-3 text-sm font-bold uppercase tracking-[0.18em] text-[var(--ink)] transition hover:border-[#5E0ED7] hover:text-[#5E0ED7]"
              >
                Deposito bagagli
              </Link>
            </div>
          </motion.header>

          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: EASE, delay: 0.08 }}
              className="space-y-5 text-sm leading-relaxed text-[var(--ink)]/65"
            >
              <div className="border border-[var(--ink)]/15 bg-white p-5">
                <h2 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--ink)]/45">
                  Come funziona
                </h2>
                <ol className="mt-3 list-decimal space-y-2 pl-4 text-[var(--ink)]/75">
                  <li>Prenoti online e ricevi il codice LP.</li>
                  <li>
                    Il pacco arriva in agenzia (o lo consegni tu) e lo
                    custodiamo.
                  </li>
                  <li>Al ritiro mostri il codice e firmi.</li>
                </ol>
              </div>
              <div className="border border-[var(--ink)]/15 bg-white p-5">
                <h2 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--ink)]/45">
                  Dove
                </h2>
                <p className="mt-2 text-[var(--ink)]/75">
                  AG SERVIZI — Via Plinio il Vecchio 72, Castellammare di Stabia
                  (NA)
                </p>
              </div>
              <Link
                href="/deposito-bagagli"
                className="inline-flex text-sm font-medium text-[#5E0ED7] underline-offset-2 hover:underline"
              >
                Cerchi deposito bagagli? Vai qui →
              </Link>
            </motion.div>

            <motion.div
              id="prenota-fermo"
              initial={reduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: EASE, delay: 0.12 }}
              className="border border-[var(--ink)]/15 bg-white p-5 sm:p-7"
            >
              <p className="mb-5 text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--ink)]/45">
                Prenota
              </p>
              <LockerPointBookingForm initialDate={initialDate} />
            </motion.div>
          </div>
        </Container>
      </div>
    </main>
  );
}

export default function FermoDepositoClient() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center bg-[var(--paper)]">
          <p className="text-sm text-[var(--ink)]/45">Caricamento…</p>
        </div>
      }
    >
      <FermoDepositoContent />
    </Suspense>
  );
}
