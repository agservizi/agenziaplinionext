"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { company, getOpeningHours } from "@/lib/site-data";
import Container from "./Container";

type LiveStatus = {
  isOpen: boolean;
  label: string;
};

function computeRomeStatus(now: Date): LiveStatus {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Rome",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const weekday = parts.find((p) => p.type === "weekday")?.value || "Mon";
  const hour = Number(parts.find((p) => p.type === "hour")?.value || 0);
  const minute = Number(parts.find((p) => p.type === "minute")?.value || 0);
  const mins = hour * 60 + minute;

  const isSunday = weekday === "Sun";
  const isSaturday = weekday === "Sat";

  if (isSunday) {
    return { isOpen: false, label: "Chiuso oggi — Riapre lunedì alle 08:45" };
  }

  if (isSaturday) {
    const satOpen = 9 * 60 + 20;
    const satClose = 12 * 60 + 30;
    if (mins >= satOpen && mins < satClose) {
      return { isOpen: true, label: "Aperto ora fino alle 12:30" };
    }
    if (mins < satOpen) {
      return { isOpen: false, label: "Apre oggi alle 09:20" };
    }
    return { isOpen: false, label: "Chiuso — Riapre lunedì alle 08:45" };
  }

  const morningOpen = 8 * 60 + 45;
  const morningClose = 13 * 60 + 20;
  const afternoonOpen = 16 * 60 + 20;
  const afternoonClose = 19 * 60;

  if (mins >= morningOpen && mins < morningClose) {
    return { isOpen: true, label: "Aperto ora fino alle 13:20" };
  }
  if (mins >= afternoonOpen && mins < afternoonClose) {
    return { isOpen: true, label: "Aperto ora fino alle 19:00" };
  }
  if (mins < morningOpen) {
    return { isOpen: false, label: "Apre oggi alle 08:45" };
  }
  if (mins >= morningClose && mins < afternoonOpen) {
    return { isOpen: false, label: "Pausa pranzo — Riapre alle 16:20" };
  }
  return { isOpen: false, label: "Chiuso — Riapre domani alle 08:45" };
}

type WeeklyHourRow = {
  day: string;
  dow: number;
  morning: string;
  afternoon: string;
  closed: boolean;
};

export default function LocalPresenceSection() {
  const [liveStatus, setLiveStatus] = useState<LiveStatus | null>(null);
  const [closureOverride, setClosureOverride] = useState<LiveStatus | null>(null);
  const [remoteHours, setRemoteHours] = useState<WeeklyHourRow[] | null>(null);
  const openingHours = remoteHours
    ? remoteHours.map((r) => ({
        day: r.day,
        hours: r.closed
          ? "Chiuso"
          : [r.morning, r.afternoon].filter(Boolean).join(" / ") || "Chiuso",
      }))
    : getOpeningHours();

  useEffect(() => {
    fetch("/api/public/site-status")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data?.weekly_hours) && data.weekly_hours.length > 0) {
          setRemoteHours(data.weekly_hours as WeeklyHourRow[]);
        }
        if (typeof data?.is_open === "boolean" && !data?.active_closure) {
          setLiveStatus({
            isOpen: data.is_open,
            label: data.is_open ? "Aperto ora" : "Chiuso ora",
          });
        }
        if (data?.active_closure) {
          const reopen = data.active_closure.reopen_date
            ? ` · Riapre il ${data.active_closure.reopen_date.split("-").reverse().join("/")}`
            : "";
          setClosureOverride({
            isOpen: false,
            label: `Chiuso · ${data.active_closure.title}${reopen}`,
          });
        }
      })
      .catch(() => {});

    const initialTimer = window.setTimeout(() => {
      setLiveStatus(computeRomeStatus(new Date()));
    }, 0);
    const id = window.setInterval(() => {
      setLiveStatus(computeRomeStatus(new Date()));
    }, 60_000);
    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(id);
    };
  }, []);

  const displayedStatus = closureOverride ?? liveStatus;

  return (
    <section className="border-t border-[var(--ink)]/12 bg-[var(--paper)] py-20 md:py-28">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-stretch">
          <div className="flex flex-col justify-between border border-[var(--ink)]/12 bg-white p-7 md:p-10">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#5E0ED7]">
                  Dove siamo
                </span>
                {displayedStatus ? (
                  <span
                    className={`inline-flex items-center gap-2 border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] ${
                      displayedStatus.isOpen
                        ? "border-emerald-700/25 bg-emerald-50 text-emerald-800"
                        : "border-[var(--ink)]/15 bg-[var(--paper)] text-[var(--ink)]/75"
                    }`}
                  >
                    <span
                      className={`h-2 w-2 ${
                        displayedStatus.isOpen ? "bg-emerald-600" : "bg-[var(--ink)]/40"
                      }`}
                    />
                    {displayedStatus.label}
                  </span>
                ) : null}
              </div>

              <h2
                className="display-type mt-5 text-[var(--ink)]"
                style={{ fontSize: "clamp(2rem, 4.5vw, 3.25rem)" }}
              >
                Passa a trovarci in Via Plinio.
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-[var(--ink)]/65 md:text-base">
                Siamo in {company.address}. Nessun numero verde o centralino: quando entri o ci chiami parli direttamente con chi segue la tua pratica dall&apos;inizio alla fine.
              </p>

              <div className="mt-8 border-t border-[var(--ink)]/10 pt-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--ink)]/45">
                  Orari di apertura
                </p>
                <dl className="mt-3 divide-y divide-[var(--ink)]/10">
                  {openingHours.map((row) => (
                    <div
                      key={row.day}
                      className="flex items-center justify-between py-2.5 text-sm"
                    >
                      <dt className="font-semibold text-[var(--ink)]">{row.day}</dt>
                      <dd className="font-mono text-xs text-[var(--ink)]/75 md:text-sm">
                        {row.hours}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={`https://wa.me/${company.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[var(--ink)] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#5E0ED7]"
              >
                Scrivici su WhatsApp
              </a>
              <a
                href={`tel:${company.phone.replace(/\s+/g, "")}`}
                className="inline-flex items-center gap-2 border border-[var(--ink)]/25 px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[var(--ink)] transition-colors hover:border-[#5E0ED7] hover:text-[#5E0ED7]"
              >
                Chiama {company.phone}
              </a>
              <a
                href={company.googleBusinessUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[var(--ink)]/15 px-5 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[var(--ink)]/75 transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)]"
              >
                Indicazioni Maps →
              </a>
            </div>
          </div>

          <div className="relative min-h-[320px] overflow-hidden border border-[var(--ink)]/12 bg-[var(--ink)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hero-ag-servizi.jpg"
              alt="Sede AG SERVIZI in Via Plinio il Vecchio 72 a Castellammare di Stabia"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-[68%_42%] contrast-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--ink)]/85 via-[var(--ink)]/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 text-white md:p-8">
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/70">
                Castellammare di Stabia · Dal 2016
              </p>
              <p className="mt-1.5 text-lg font-bold leading-snug">
                Via Plinio il Vecchio 72
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent("plinio:open-booking"))}
                  className="bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[var(--ink)] transition-colors hover:bg-[#5E0ED7] hover:text-white"
                >
                  Prenota un appuntamento
                </button>
                <Link
                  href="/chi-siamo"
                  className="text-xs font-bold uppercase tracking-[0.16em] text-white/85 underline underline-offset-4 hover:text-white"
                >
                  La nostra storia
                </Link>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
