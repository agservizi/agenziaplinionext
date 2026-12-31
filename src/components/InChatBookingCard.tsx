"use client";

import { useEffect, useState, type FormEvent } from "react";
import { BOOKING_SERVICE_OPTIONS, resolveClientBookingApiBase } from "@/lib/booking-api";
import { company } from "@/lib/site-data";

type BookingSlot = {
  start: string;
  end: string;
};

type InChatBookingCardProps = {
  initialService?: string;
  onCancel: () => void;
  onSuccess: (summary: { service: string; startIso: string; name: string }) => void;
};

function getNextBookableDate(): string {
  const date = new Date();
  while (date.getDay() === 0) {
    date.setDate(date.getDate() + 1);
  }
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function isSunday(value: string): boolean {
  if (!value) return false;
  return new Date(`${value}T12:00:00`).getDay() === 0;
}

function formatSlotTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("it-IT", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function InChatBookingCard({
  initialService,
  onCancel,
  onSuccess,
}: InChatBookingCardProps) {
  const minDate = getNextBookableDate();
  const [service, setService] = useState(
    initialService || BOOKING_SERVICE_OPTIONS[0]?.value || "",
  );
  const [date, setDate] = useState(minDate);
  const [slots, setSlots] = useState<BookingSlot[]>([]);
  const [selectedTime, setSelectedTime] = useState("");
  const [slotStatus, setSlotStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [slotMessage, setSlotMessage] = useState("");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [submitStatus, setSubmitStatus] = useState<"idle" | "loading" | "error">("idle");
  const [submitMessage, setSubmitMessage] = useState("");
  const [blockedDates, setBlockedDates] = useState<string[]>([]);

  useEffect(() => {
    fetch("/api/public/site-status")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data?.blocked_dates)) {
          setBlockedDates(data.blocked_dates);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!date) return;
    if (isSunday(date)) {
      const timer = window.setTimeout(() => {
        setSlots([]);
        setSelectedTime("");
        setSlotStatus("error");
        setSlotMessage("La domenica siamo chiusi: scegli un altro giorno.");
      }, 0);
      return () => window.clearTimeout(timer);
    }
    if (blockedDates.includes(date)) {
      const timer = window.setTimeout(() => {
        setSlots([]);
        setSelectedTime("");
        setSlotStatus("error");
        setSlotMessage("In questa data siamo chiusi per festività o ferie: scegli un altro giorno.");
      }, 0);
      return () => window.clearTimeout(timer);
    }

    let active = true;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setSlotStatus("loading");
      setSlotMessage("");
      setSelectedTime("");

      const apiBase = resolveClientBookingApiBase();
      fetch(`${apiBase}/api/booking/availability?date=${encodeURIComponent(date)}`, {
        cache: "no-store",
        signal: controller.signal,
      })
        .then(async (res) => {
          const data = (await res.json().catch(() => ({}))) as {
            slots?: BookingSlot[];
            message?: string;
          };
          if (!active) return;
          if (!res.ok) {
            setSlots([]);
            setSlotStatus("error");
            setSlotMessage(data.message || "Servizio prenotazioni al momento non raggiungibile.");
            return;
          }
          const loaded = Array.isArray(data.slots) ? data.slots : [];
          setSlots(loaded);
          setSelectedTime(loaded[0]?.start || "");
          setSlotStatus("ready");
          if (loaded.length === 0) {
            setSlotMessage(data.message || "Nessun orario libero per questa data.");
          }
        })
        .catch(() => {
          if (!active) return;
          setSlots([]);
          setSlotStatus("error");
          setSlotMessage("Servizio prenotazioni non raggiungibile al momento.");
        });
    }, 0);

    return () => {
      active = false;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [date]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!service || !date || !selectedTime || !name.trim() || !phone.trim() || !email.trim()) {
      setSubmitStatus("error");
      setSubmitMessage("Compila servizio, orario, nome, telefono ed email.");
      return;
    }

    setSubmitStatus("loading");
    setSubmitMessage("");

    try {
      const apiBase = resolveClientBookingApiBase();
      const res = await fetch(`${apiBase}/api/booking`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service,
          date,
          time: formatSlotTime(selectedTime),
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          notes: notes.trim(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        message?: string;
        start?: string;
      };
      if (!res.ok) {
        setSubmitStatus("error");
        setSubmitMessage(data.message || "Non sono riuscito a salvare la prenotazione.");
        return;
      }
      onSuccess({
        service,
        startIso: data.start || selectedTime,
        name: name.trim(),
      });
    } catch {
      setSubmitStatus("error");
      setSubmitMessage("Servizio prenotazioni non raggiungibile al momento.");
    }
  }

  const whatsappFallbackHref = `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(
    `Ciao AG SERVIZI, vorrei prenotare un appuntamento:\n- Servizio: ${service}\n- Data: ${date}\n- Ora: ${selectedTime ? formatSlotTime(selectedTime) : "da concordare"}\n- Nome: ${name || "-"}\n- Telefono: ${phone || "-"}${notes ? `\n- Note: ${notes}` : ""}`,
  )}`;

  return (
    <div className="border border-[#5E0ED7] bg-white p-4 text-[var(--ink)]">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--ink)]/10 pb-2.5">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#5E0ED7]">
            Prenota qui in chat
          </p>
          <p className="text-xs font-bold text-[var(--ink)]">
            Scegli servizio, giorno e ora
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="border border-[var(--ink)]/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--ink)]/60 transition hover:border-[var(--ink)] hover:text-[var(--ink)]"
        >
          Chiudi
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-3 space-y-3">
        <label className="block">
          <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--ink)]/55">
            Servizio
          </span>
          <select
            value={service}
            onChange={(e) => setService(e.target.value)}
            className="w-full border border-[var(--ink)]/20 bg-[var(--paper)]/40 px-3 py-2 text-xs font-medium text-[var(--ink)] outline-none focus:border-[#5E0ED7]"
          >
            {BOOKING_SERVICE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--ink)]/55">
            Giorno
          </span>
          <input
            type="date"
            min={minDate}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full border border-[var(--ink)]/20 bg-[var(--paper)]/40 px-3 py-2 text-xs font-medium text-[var(--ink)] outline-none focus:border-[#5E0ED7]"
          />
        </label>

        <div>
          <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--ink)]/55">
            Orario disponibile
          </span>
          {slotStatus === "loading" ? (
            <p className="text-xs text-[var(--ink)]/60">Controllo gli orari liberi...</p>
          ) : null}

          {slotStatus === "error" ? (
            <div className="border border-red-700/25 bg-red-50 p-3 text-xs text-red-900">
              <p className="font-semibold">{slotMessage}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <a
                  href={whatsappFallbackHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[var(--ink)] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white transition hover:bg-[#5E0ED7]"
                >
                  Prenota su WhatsApp →
                </a>
                <a
                  href={`tel:${company.phone.replace(/\s+/g, "")}`}
                  className="border border-red-900/25 bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-red-900"
                >
                  Chiama
                </a>
              </div>
            </div>
          ) : null}

          {slotStatus === "ready" && slots.length === 0 ? (
            <p className="text-xs text-[var(--ink)]/65">{slotMessage}</p>
          ) : null}

          {slotStatus === "ready" && slots.length > 0 ? (
            <div className="grid grid-cols-4 gap-1.5">
              {slots.map((slot) => {
                const active = selectedTime === slot.start;
                return (
                  <button
                    key={slot.start}
                    type="button"
                    onClick={() => setSelectedTime(slot.start)}
                    className={`border py-1.5 text-xs font-bold transition ${
                      active
                        ? "border-[#5E0ED7] bg-[#5E0ED7] text-white"
                        : "border-[var(--ink)]/15 bg-white text-[var(--ink)] hover:border-[#5E0ED7]"
                    }`}
                  >
                    {formatSlotTime(slot.start)}
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        {selectedTime ? (
          <div className="space-y-2 border-t border-[var(--ink)]/10 pt-3">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nome e cognome *"
              className="w-full border border-[var(--ink)]/20 bg-white px-3 py-2 text-xs text-[var(--ink)] outline-none focus:border-[#5E0ED7]"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Telefono *"
                className="w-full border border-[var(--ink)]/20 bg-white px-3 py-2 text-xs text-[var(--ink)] outline-none focus:border-[#5E0ED7]"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email *"
                className="w-full border border-[var(--ink)]/20 bg-white px-3 py-2 text-xs text-[var(--ink)] outline-none focus:border-[#5E0ED7]"
              />
            </div>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Note (facoltativo)"
              className="w-full border border-[var(--ink)]/20 bg-white px-3 py-2 text-xs text-[var(--ink)] outline-none focus:border-[#5E0ED7]"
            />
          </div>
        ) : null}

        {submitStatus === "error" && submitMessage ? (
          <div className="border border-red-700/25 bg-red-50 p-3 text-xs text-red-900">
            <p className="font-semibold">{submitMessage}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <a
                href={whatsappFallbackHref}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[var(--ink)] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white transition hover:bg-[#5E0ED7]"
              >
                Invia su WhatsApp →
              </a>
            </div>
          </div>
        ) : null}

        {selectedTime ? (
          <button
            type="submit"
            disabled={submitStatus === "loading"}
            className="w-full bg-[var(--ink)] py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[#5E0ED7] disabled:opacity-50"
          >
            {submitStatus === "loading" ? "Sto confermando..." : "Conferma appuntamento"}
          </button>
        ) : null}
      </form>
    </div>
  );
}
