"use client";

import { useState, type FormEvent } from "react";

type PaymentDetail = {
  code: string;
  status: string;
  amount: string | number | null;
  fee: string | number | null;
  totalAmount: string | number | null;
  payeeName: string | null;
  payerName: string | null;
  reason: string | null;
  date: string;
  scheduledDate: string | null;
};

function statusLabel(status: string): string {
  if (status === "PAID") return "Pagato";
  if (status === "SCHEDULED") return "Programmato";
  return "Preso in carico";
}

export function LivePaymentVerifyWidget() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [payment, setPayment] = useState<PaymentDetail | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = code.trim();
    if (!trimmed) return;
    setError("");
    setPayment(null);
    setLoading(true);
    try {
      const res = await fetch("/api/public/verify-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: trimmed }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.payment) {
        throw new Error(data?.message || "Codice non trovato.");
      }
      setPayment(data.payment as PaymentDetail);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Errore nella verifica.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="border border-[var(--ink)]/15 bg-white p-6 sm:p-8">
      <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#5E0ED7]">
        Verifica Live · DropPoint
      </p>
      <h3 className="mt-1 text-xl font-bold uppercase tracking-[0.04em] text-[var(--ink)]">
        Controlla stato di un pagamento
      </h3>
      <p className="mt-1 text-xs text-[var(--ink)]/65">
        Inserisci il codice ricevuta per verificare subito se il bollettino o PagoPA risulta pagato.
      </p>

      <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          required
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Es. codice ricevuta"
          className="flex-1 border border-[var(--ink)]/25 bg-[var(--paper)] px-3 py-2.5 text-sm font-medium focus:border-[#5E0ED7] focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-[var(--ink)] px-6 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[#5E0ED7] disabled:opacity-60"
        >
          {loading ? "Verifica..." : "Verifica ricevuta"}
        </button>
      </form>

      {error ? (
        <p className="mt-4 border border-red-300 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
          {error}
        </p>
      ) : null}

      {payment ? (
        <div className="mt-4 grid gap-3 border border-[var(--ink)]/15 bg-[var(--paper)] p-4 sm:grid-cols-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--ink)]/55">
              Stato
            </p>
            <p className="mt-1 text-sm font-bold text-[#5E0ED7]">{statusLabel(payment.status)}</p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--ink)]/55">
              Totale
            </p>
            <p className="mt-1 text-sm font-bold text-[var(--ink)]">
              {payment.totalAmount != null ? `€${payment.totalAmount}` : "n/d"}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--ink)]/55">
              Beneficiario
            </p>
            <p className="mt-1 text-sm font-semibold text-[var(--ink)]">
              {payment.payeeName || "n/d"}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--ink)]/55">
              Data
            </p>
            <p className="mt-1 text-sm text-[var(--ink)]">{payment.date || "n/d"}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function LivePaymentVerifySection() {
  return (
    <section className="border-b border-[var(--ink)]/10 bg-[var(--paper)] py-14">
      <div className="mx-auto max-w-[1400px] px-6 sm:px-10">
        <LivePaymentVerifyWidget />
      </div>
    </section>
  );
}
