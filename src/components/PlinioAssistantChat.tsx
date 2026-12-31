"use client";

/**
 * Callers: src/components/AppShell.tsx (dynamic, ssr:false).
 * API: POST /api/public/plinio-assistant — unchanged.
 * Schema: ChatMessage / AssistantPayload — UI only.
 * User: "converti anche il chatbot a brutal editorial"
 */
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import InChatBookingCard from "@/components/InChatBookingCard";
import InChatTiConvieneCard from "@/components/InChatTiConvieneCard";
import {
  clientFallbackReply,
  includesAny,
  normalize,
} from "@/lib/plinio-chat-fallback.mjs";

type ChatMessage = {
  id: string;
  role: "assistant" | "user";
  content: string;
  createdAt: number;
};

type PlinioAssistantChatProps = {
  pathname: string;
};

type AssistantPayload = {
  message?: string;
  suggested_prompts?: string[];
  focus_scope?: string | null;
  intents?: string[];
  intent?: string | null;
  handoff_recommended?: boolean;
};

const HOURS_WHATSAPP_PHONE = "393773798570";
const HOURS_WHATSAPP_TEXT = "Ciao, vorrei conferma sugli orari di apertura.";
const MAPS_PLACE_QUERY = "AG SERVIZI VIA PLINIO 72 DI CAVALIERE CARMINE";
const ACCENT = "#5E0ED7";
const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const QUICK_PROMPT_POOL = [
  "Come faccio ad attivare lo SPID?",
  "Che documenti servono per la PEC?",
  "Mi aiuti a scegliere tra Fastweb e Iliad?",
  "Fate attivazioni luce e gas?",
  "Fate pagamenti pagoPA, F24 o bollettini?",
  "Cosa serve per una spedizione nazionale?",
  "Cosa serve per una spedizione internazionale?",
  "Traccia una spedizione",
  "Dove vi trovate?",
  "Quali sono gli orari?",
  "Posso parlare con un operatore?",
  "Come funziona la firma digitale?",
];

const QUICK_PROMPTS_VISIBLE = 4;
const CHAT_HISTORY_STORAGE_KEY = "plinio:chat:history";
const CHAT_HISTORY_MAX_MESSAGES = 50;

const CONTEXTUAL_PROMPTS: Record<string, string[]> = {
  "/": ["Che servizi offrite?", "Dove vi trovate?", "Come posso prenotare?"],
  "/servizi": ["Quali servizi di telefonia avete?", "Come attivo lo SPID?", "Fate spedizioni?"],
  "/chi-siamo": ["Da quanto siete aperti?", "Quanti servizi offrite?"],
  "/contatti": ["Quali sono gli orari?", "Posso venire senza appuntamento?"],
  "/consulenza": ["Come funziona la consulenza?", "È gratuita?"],
  "/prenota": ["Come prenoto un appuntamento?", "Quali servizi posso prenotare?"],
  "/web-agency": ["Quanto costa un sito web?", "Che tecnologie usate?"],
};

function inferBookingServiceFromContext(
  chatMessages: ChatMessage[],
  triggerMessageContent?: string,
): string {
  const candidates = [
    triggerMessageContent || "",
    ...chatMessages
      .slice(-6)
      .reverse()
      .map((m) => m.content),
  ];

  const rules: Array<{ service: string; keywords: string[] }> = [
    {
      service: "Servizi digitali",
      keywords: ["spid", "pec", "firma digitale", "namirial", "identita digitale"],
    },
    {
      service: "Pratiche CAF e Patronato",
      keywords: ["caf", "patronato", "isee", "730", "dsu", "naspi", "pensione", "invalidita", "assegno unico", "succession"],
    },
    {
      service: "Consulenza energia",
      keywords: ["luce", "gas", "bolletta", "enel", "a2a", "plenitude", "sentra", "pod", "pdr", "energia", "kwh"],
    },
    {
      service: "Spedizioni assistite",
      keywords: ["spediz", "spedire", "pacco", "pacchi", "brt", "inpost", "corriere", "fermo deposito", "vinted", "send"],
    },
    {
      service: "Web Agency",
      keywords: ["sito web", "siti web", "gestionale", "ecommerce", "e-commerce", "web agency"],
    },
    {
      service: "Consulenza telefonia",
      keywords: ["telefonia", "telefono", "sim", "fibra", "iliad", "fastweb", "ho mobile", "ho.", "digi", "portabilita"],
    },
  ];

  for (const text of candidates) {
    if (!text) continue;
    for (const rule of rules) {
      if (includesAny(text, rule.keywords)) {
        return rule.service;
      }
    }
  }
  return "Consulenza telefonia";
}

function makeChatMessage(role: ChatMessage["role"], content: string): ChatMessage {
  return {
    id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    role,
    content,
    createdAt: Date.now(),
  };
}

function rotateQuickPrompts(pool: string[], offset: number, size: number) {
  if (pool.length === 0 || size <= 0) return [];
  const start = ((offset % pool.length) + pool.length) % pool.length;
  const max = Math.min(size, pool.length);
  return Array.from({ length: max }, (_, index) => pool[(start + index) % pool.length]);
}

function buildAssistantEndpoint() {
  if (typeof window === "undefined") return "/api/public/plinio-assistant";
  return `${window.location.origin}/api/public/plinio-assistant`;
}

function buildHoursWhatsappLink() {
  return `https://wa.me/${HOURS_WHATSAPP_PHONE}?text=${encodeURIComponent(HOURS_WHATSAPP_TEXT)}`;
}

function buildGoogleMapsLink() {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAPS_PLACE_QUERY)}`;
}

function relativeTime(ts: number): string {
  const diff = Math.floor((Date.now() - ts) / 1000);
  if (diff < 60) return "adesso";
  if (diff < 3600) return `${Math.floor(diff / 60)} min fa`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} ore fa`;
  return `${Math.floor(diff / 86400)} giorni fa`;
}

function loadChatHistory(): ChatMessage[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CHAT_HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(-CHAT_HISTORY_MAX_MESSAGES);
  } catch {
    return [];
  }
}

function saveChatHistory(messages: ChatMessage[]) {
  if (typeof window === "undefined") return;
  try {
    const trimmed = messages.slice(-CHAT_HISTORY_MAX_MESSAGES);
    window.localStorage.setItem(CHAT_HISTORY_STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    /* quota exceeded */
  }
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 px-4 py-3" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="h-1.5 w-1.5 bg-[var(--ink)]/35"
          style={{
            animation: `plinioTyping 1.1s ease-in-out ${i * 0.14}s infinite`,
          }}
        />
      ))}
    </div>
  );
}

export default function PlinioAssistantChat({ pathname }: PlinioAssistantChatProps) {
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [quickPromptOffset, setQuickPromptOffset] = useState(0);
  const [serverPrompts, setServerPrompts] = useState<string[]>([]);
  const [handoffData, setHandoffData] = useState<{ show: boolean; whatsappLink: string } | null>(null);
  const [bookingFlowOpen, setBookingFlowOpen] = useState(false);
  const [bookingInitialService, setBookingInitialService] = useState("Consulenza telefonia");
  const [tiConvieneFlowOpen, setTiConvieneFlowOpen] = useState(false);
  const [operatorFormOpen, setOperatorFormOpen] = useState(false);
  const [operatorSessionUuid, setOperatorSessionUuid] = useState<string | null>(null);
  const [operatorLastMsgId, setOperatorLastMsgId] = useState(0);
  const [operatorName, setOperatorName] = useState("");
  const [operatorPhone, setOperatorPhone] = useState("");
  const [operatorLoading, setOperatorLoading] = useState(false);
  const [operatorError, setOperatorError] = useState("");
  const [operatorChatEnabled, setOperatorChatEnabled] = useState(true);

  useEffect(() => {
    fetch("/api/public/site-status")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (typeof data?.area_clienti_config?.operator_chat_enabled === "boolean") {
          setOperatorChatEnabled(data.area_clienti_config.operator_chat_enabled);
        }
      })
      .catch(() => {});
  }, []);
  const [, setTimestampTick] = useState(() => Date.now());

  const messagesViewportRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const defaultWelcomeMessage = makeChatMessage(
    "assistant",
    "Ciao, sono Plinio. Pagamenti, SPID, PEC, telefonia, spedizioni e il resto: dimmi cosa ti serve.",
  );

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const stored = loadChatHistory();
    return stored.length > 0 ? stored : [defaultWelcomeMessage];
  });

  const endpoint = useMemo(buildAssistantEndpoint, []);

  const visibleMessages = useMemo(() => messages.slice(-12), [messages]);

  const quickPrompts = useMemo(
    () => rotateQuickPrompts(QUICK_PROMPT_POOL, quickPromptOffset, QUICK_PROMPTS_VISIBLE),
    [quickPromptOffset],
  );

  const contextualPrompts = useMemo(() => {
    const base = pathname.replace(/\/$/, "") || "/";
    return CONTEXTUAL_PROMPTS[base] ?? null;
  }, [pathname]);

  const promptsForUi = useMemo(() => {
    if (serverPrompts.length > 0) return serverPrompts.slice(0, QUICK_PROMPTS_VISIBLE);
    if (contextualPrompts) return contextualPrompts.slice(0, QUICK_PROMPTS_VISIBLE);
    return quickPrompts;
  }, [serverPrompts, contextualPrompts, quickPrompts]);

  useEffect(() => {
    saveChatHistory(messages);
  }, [messages]);

  useEffect(() => {
    const interval = window.setInterval(() => setTimestampTick(Date.now()), 30_000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (QUICK_PROMPT_POOL.length === 0) return;
    const seed = Math.floor(Date.now() / 1000) % QUICK_PROMPT_POOL.length;
    setQuickPromptOffset(seed);
  }, []);

  useEffect(() => {
    if (!open || QUICK_PROMPT_POOL.length === 0) return;
    setQuickPromptOffset((prev) => (prev + QUICK_PROMPTS_VISIBLE) % QUICK_PROMPT_POOL.length);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const viewport = messagesViewportRef.current;
    if (!viewport) return;
    viewport.scrollTop = viewport.scrollHeight;
  }, [open, messages, loading, bookingFlowOpen, tiConvieneFlowOpen, operatorFormOpen]);

  useEffect(() => {
    if (!open || !operatorSessionUuid) return;
    let cancelled = false;
    const poll = async () => {
      try {
        const res = await fetch(
          `/api/public/plinio-chat/${encodeURIComponent(operatorSessionUuid)}/messages?after_id=${operatorLastMsgId}`,
          { cache: "no-store" },
        );
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as {
          status?: string;
          messages?: Array<{ id: number; sender_type: string; sender_name?: string; body: string }>;
        };
        const incoming = Array.isArray(data.messages) ? data.messages : [];
        if (incoming.length > 0 && !cancelled) {
          const maxId = incoming.reduce((acc, m) => Math.max(acc, m.id), operatorLastMsgId);
          setOperatorLastMsgId(maxId);
          const toAdd = incoming
            .filter((m) => m.sender_type === "operator" || m.sender_type === "system")
            .map((m) =>
              makeChatMessage(
                "assistant",
                m.sender_type === "operator"
                  ? `${m.sender_name || "Operatore"}: ${m.body}`
                  : m.body,
              ),
            );
          if (toAdd.length > 0) {
            setMessages((prev) => [...prev, ...toAdd]);
          }
        }
        if (data.status === "closed" && !cancelled) {
          setOperatorSessionUuid(null);
        }
      } catch {
        /* ignore transient poll error */
      }
    };
    const timer = window.setInterval(() => void poll(), 4000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [open, operatorSessionUuid, operatorLastMsgId]);

  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyTouchAction = body.style.touchAction;
    const prevBodyOverscroll = body.style.overscrollBehavior;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.style.touchAction = "none";
    body.style.overscrollBehavior = "none";
    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.touchAction = prevBodyTouchAction;
      body.style.overscrollBehavior = prevBodyOverscroll;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    const t = window.setTimeout(() => inputRef.current?.focus(), reduced ? 0 : 200);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.clearTimeout(t);
    };
  }, [open, reduced]);

  async function sendMessage(message: string) {
    const trimmed = message.trim();
    if (!trimmed || loading) return;

    const nextMessages = [...messages, makeChatMessage("user", trimmed)];
    setMessages(nextMessages);
    setInput("");

    if (QUICK_PROMPT_POOL.length > 0) {
      setQuickPromptOffset((prev) => (prev + 1) % QUICK_PROMPT_POOL.length);
    }

    if (operatorSessionUuid) {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/public/plinio-chat/${encodeURIComponent(operatorSessionUuid)}/messages`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ body: trimmed }),
          },
        );
        const d = await res.json().catch(() => ({}));
        if (d?.message?.id) {
          setOperatorLastMsgId((prev) => Math.max(prev, Number(d.message.id)));
        }
      } catch {
        setMessages((prev) => [
          ...prev,
          makeChatMessage("assistant", "Errore nell'invio all'operatore. Riprova o scrivici su WhatsApp."),
        ]);
      } finally {
        setLoading(false);
      }
      return;
    }

    setLoading(true);

    try {
      /**
       * Callers: sendMessage() in this file. Timeout must exceed server LLM chain.
       * User screenshot: "La risposta sta impiegando troppo" on "cosa mi conviene?"
       */
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 60_000);

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pathname,
          messages: nextMessages.slice(-10),
        }),
        signal: controller.signal,
      });

      window.clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`server_error:${response.status}`);
      }

      const rawText = await response.text();
      let payload: AssistantPayload = {};
      try {
        payload = JSON.parse(rawText) as AssistantPayload;
      } catch {
        payload = {};
      }

      const reply = payload.message?.trim() || clientFallbackReply(trimmed, nextMessages);
      const nextPrompts = Array.isArray(payload.suggested_prompts)
        ? payload.suggested_prompts
            .map((item) => (typeof item === "string" ? item.trim() : ""))
            .filter((item) => item !== "")
        : [];
      if (nextPrompts.length > 0) {
        setServerPrompts(Array.from(new Set(nextPrompts)).slice(0, QUICK_PROMPTS_VISIBLE));
      }

      if (payload.handoff_recommended) {
        setHandoffData({
          show: true,
          whatsappLink: buildHoursWhatsappLink(),
        });
      }

      if (payload.intent === "book_appointment") {
        setTiConvieneFlowOpen(false);
        setOperatorFormOpen(false);
        setBookingInitialService(inferBookingServiceFromContext(nextMessages, reply));
        setBookingFlowOpen(true);
      } else if (payload.intent === "check_bill") {
        setBookingFlowOpen(false);
        setOperatorFormOpen(false);
        setTiConvieneFlowOpen(true);
      } else if (payload.intent === "talk_to_operator") {
        setBookingFlowOpen(false);
        setTiConvieneFlowOpen(false);
        setOperatorFormOpen(true);
      }

      setMessages((prev) => [...prev, makeChatMessage("assistant", reply)]);
    } catch (err: unknown) {
      let errorReply: string;
      if (err instanceof DOMException && err.name === "AbortError") {
        errorReply = "La risposta sta impiegando troppo. Riprova o scrivici su WhatsApp.";
      } else if (err instanceof TypeError) {
        errorReply = "Sembra che tu sia offline. Controlla la connessione e riprova.";
      } else if (err instanceof Error && err.message.startsWith("server_error:")) {
        errorReply = "Il servizio è temporaneamente non disponibile. Riprova tra qualche secondo.";
      } else {
        errorReply = clientFallbackReply(trimmed, nextMessages);
      }

      setMessages((prev) => [...prev, makeChatMessage("assistant", errorReply)]);
    } finally {
      setLoading(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  function onClearChat() {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(CHAT_HISTORY_STORAGE_KEY);
    }
    setMessages([defaultWelcomeMessage]);
    setHandoffData(null);
    setBookingFlowOpen(false);
    setTiConvieneFlowOpen(false);
    setOperatorFormOpen(false);
    setOperatorSessionUuid(null);
    setOperatorLastMsgId(0);
  }

  function formatConfirmedBookingDate(iso: string) {
    try {
      return new Intl.DateTimeFormat("it-IT", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  }

  function shouldShowHoursWhatsappCta(content: string) {
    const value = normalize(content);
    return value.includes("orari indicativi") && value.includes("conferma aggiornata");
  }

  function shouldShowMapsCta(content: string) {
    const value = normalize(content);
    return (
      value.includes("via plinio il vecchio 72") ||
      (value.includes("castellammare di stabia") && value.includes("na"))
    );
  }

  function shouldShowBookingButton(content: string) {
    const value = normalize(content);
    return includesAny(value, ["prenotare", "appuntamento", "prenota", "prenotazione"]);
  }

  const panelMotion = reduced
    ? { initial: false as const, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, y: 18 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: 12 },
      };

  return (
    <>
      <style>{`
        @keyframes plinioTyping {
          0%, 70%, 100% { opacity: 0.25; transform: translateY(0); }
          35% { opacity: 1; transform: translateY(-3px); }
        }
        .plinio-scroll::-webkit-scrollbar { width: 3px; }
        .plinio-scroll::-webkit-scrollbar-track { background: transparent; }
        .plinio-scroll::-webkit-scrollbar-thumb { background: rgba(11,17,32,0.25); }
        .plinio-scroll {
          scrollbar-width: thin;
          scrollbar-color: rgba(11,17,32,0.25) transparent;
          overscroll-behavior: contain;
          -webkit-overflow-scrolling: touch;
          touch-action: pan-y;
        }
      `}</style>

      <AnimatePresence>
        {open ? (
          <motion.div
            key="chat-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Plinio, assistente AG SERVIZI"
            {...panelMotion}
            transition={{ duration: reduced ? 0.01 : 0.35, ease: EASE }}
            className="fixed inset-0 z-50 flex h-dvh max-h-dvh flex-col overflow-hidden border border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)] overscroll-none sm:inset-auto sm:bottom-6 sm:right-6 sm:h-[min(640px,calc(100dvh-3rem))] sm:max-h-[min(640px,calc(100dvh-3rem))] sm:w-[min(400px,calc(100vw-1.5rem))]"
          >
            <div className="flex shrink-0 items-center justify-between border-b border-[var(--ink)] bg-[var(--ink)] px-4 py-3.5 text-white">
              <div className="flex min-w-0 items-center gap-3">
                <img
                  src="/plinio-bot.png"
                  alt=""
                  aria-hidden="true"
                  className="h-10 w-10 object-contain"
                  draggable={false}
                />
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#22d3ee]/80">
                    Assistente
                  </p>
                  <p className="mt-0.5 text-sm font-bold uppercase tracking-[0.08em]">Plinio</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {operatorChatEnabled ? (
                  <button
                    type="button"
                    onClick={() => {
                      setBookingFlowOpen(false);
                      setTiConvieneFlowOpen(false);
                      setOperatorFormOpen((v) => !v);
                    }}
                    className="border border-white/25 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white/85 transition hover:border-white hover:bg-white hover:text-[#5E0ED7]"
                  >
                    {operatorSessionUuid ? "Operatore LIVE" : "Operatore"}
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={onClearChat}
                  className="px-3 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-white/40 transition hover:text-white"
                  aria-label="Cancella chat"
                >
                  Cancella
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="flex h-10 w-10 items-center justify-center border border-white/20 text-white/70 transition hover:border-white hover:text-white"
                  aria-label="Chiudi chat"
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                    <path d="M1 1L13 13M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
                  </svg>
                </button>
              </div>
            </div>

            <div
              ref={messagesViewportRef}
              className="plinio-scroll min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4"
              role="log"
              aria-live="polite"
              aria-relevant="additions"
              onWheel={(event) => event.stopPropagation()}
            >
              <AnimatePresence initial={false}>
                {visibleMessages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={reduced ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: reduced ? 0.01 : 0.22, ease: EASE }}
                    className={`max-w-[90%] ${message.role === "user" ? "ml-auto" : ""}`}
                  >
                    <div
                      className={`border px-4 py-3 text-sm leading-relaxed ${
                        message.role === "assistant"
                          ? "border-[var(--ink)]/15 bg-white text-[var(--ink)]"
                          : "border-[var(--ink)] bg-[var(--ink)] text-white"
                      }`}
                    >
                      {message.role === "assistant" ? (
                        <div className="space-y-3">
                          <p>{message.content}</p>
                          {shouldShowHoursWhatsappCta(message.content) ? (
                            <a
                              href={buildHoursWhatsappLink()}
                              target="_blank"
                              rel="noreferrer"
                              className="brutal-cta-ink inline-flex bg-[var(--ink)] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[#5E0ED7]"
                            >
                              Conferma orari WhatsApp
                            </a>
                          ) : null}
                          {shouldShowMapsCta(message.content) ? (
                            <a
                              href={buildGoogleMapsLink()}
                              target="_blank"
                              rel="noreferrer"
                              className="brutal-cta-ink inline-flex bg-[var(--ink)] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[#5E0ED7]"
                            >
                              Apri Google Maps
                            </a>
                          ) : null}
                          {shouldShowBookingButton(message.content) ? (
                            <button
                              type="button"
                              onClick={() => {
                                setBookingInitialService(
                                  inferBookingServiceFromContext(messages, message.content),
                                );
                                setBookingFlowOpen(true);
                              }}
                              className="brutal-cta-ink inline-flex bg-[#5E0ED7] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[var(--ink)]"
                            >
                              Prenota appuntamento
                            </button>
                          ) : null}
                        </div>
                      ) : (
                        message.content
                      )}
                    </div>
                    <p
                      className="mt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--ink)]/30"
                      suppressHydrationWarning
                    >
                      {relativeTime(message.createdAt)}
                    </p>
                  </motion.div>
                ))}
              </AnimatePresence>

              {handoffData?.show ? (
                <motion.div
                  initial={reduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="border border-[var(--ink)] bg-[var(--ink)] p-4 text-white"
                >
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#22d3ee]/80">
                    Operatore
                  </p>
                  <p className="mt-2 text-sm font-bold uppercase tracking-[0.04em]">
                    Serve assistenza personalizzata
                  </p>
                  <p className="mt-1 text-sm text-white/55">
                    Per questa richiesta è meglio parlare con noi.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <a
                      href={handoffData.whatsappLink}
                      target="_blank"
                      rel="noreferrer"
                      className="brutal-cta-paper inline-flex bg-white px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.16em] transition hover:bg-[#5E0ED7]"
                    >
                      WhatsApp
                    </a>
                    <a
                      href="tel:+393773798570"
                      className="inline-flex border border-white/25 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white transition hover:border-[#22d3ee] hover:text-[#22d3ee]"
                    >
                      Chiama
                    </a>
                  </div>
                </motion.div>
              ) : null}

              {operatorFormOpen && !operatorSessionUuid ? (
                <div className="border border-[#5E0ED7] bg-white p-4 text-[var(--ink)]">
                  <div className="flex items-start justify-between gap-2 border-b border-[var(--ink)]/10 pb-2">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#5E0ED7]">
                        Parla con un operatore
                      </p>
                      <p className="mt-0.5 text-xs font-semibold">
                        Trasferiamo questa chat allo sportello su Gestiio
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setOperatorFormOpen(false)}
                      className="border border-[var(--ink)]/20 px-2 py-1 text-[10px] font-bold uppercase"
                    >
                      Chiudi
                    </button>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={operatorName}
                      onChange={(e) => setOperatorName(e.target.value)}
                      placeholder="Il tuo nome"
                      className="border border-[var(--ink)]/25 bg-[var(--paper)] px-2.5 py-2 text-xs"
                    />
                    <input
                      type="tel"
                      value={operatorPhone}
                      onChange={(e) => setOperatorPhone(e.target.value)}
                      placeholder="Telefono / WhatsApp"
                      className="border border-[var(--ink)]/25 bg-[var(--paper)] px-2.5 py-2 text-xs"
                    />
                  </div>
                  {operatorError ? (
                    <p className="mt-2 text-xs text-red-700">{operatorError}</p>
                  ) : null}
                  <button
                    type="button"
                    disabled={operatorLoading}
                    onClick={async () => {
                      setOperatorError("");
                      setOperatorLoading(true);
                      try {
                        const res = await fetch("/api/public/plinio-chat/handoff", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            customer_name: operatorName || "Visitatore sito",
                            customer_phone: operatorPhone || undefined,
                            page_path: pathname,
                            history: messages.slice(-12).map((m) => ({
                              role: m.role,
                              content: m.content,
                            })),
                          }),
                        });
                        const data = await res.json().catch(() => ({}));
                        if (!res.ok || !data?.session_uuid) {
                          throw new Error(data?.message || "Operatore non disponibile ora.");
                        }
                        const msgs = Array.isArray(data.messages) ? data.messages : [];
                        const maxId = msgs.reduce((acc: number, m: { id?: number }) => Math.max(acc, Number(m.id || 0)), 0);
                        setOperatorLastMsgId(maxId);
                        setOperatorSessionUuid(String(data.session_uuid));
                        setOperatorFormOpen(false);
                        setMessages((prev) => [
                          ...prev,
                          makeChatMessage(
                            "assistant",
                            "Ti ho collegato con lo sportello! Scrivi pure qui sotto: appena un operatore risponde da Gestiio vedrai il messaggio in questa chat.",
                          ),
                        ]);
                      } catch (err) {
                        setOperatorError(
                          err instanceof Error ? err.message : "Errore collegamento operatore.",
                        );
                      } finally {
                        setOperatorLoading(false);
                      }
                    }}
                    className="mt-3 w-full bg-[#5E0ED7] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white hover:bg-[#4c0ab3] disabled:opacity-60"
                  >
                    {operatorLoading ? "Collegamento..." : "Avvia chat con operatore"}
                  </button>
                </div>
              ) : null}

              {tiConvieneFlowOpen ? (
                <InChatTiConvieneCard
                  onCancel={() => setTiConvieneFlowOpen(false)}
                  onBookEnergy={(summaryText) => {
                    setTiConvieneFlowOpen(false);
                    setMessages((prev) => [
                      ...prev,
                      makeChatMessage("assistant", `${summaryText} Scegli giorno e orario qui sotto per completare in sede.`),
                    ]);
                    setBookingInitialService("Consulenza energia");
                    setBookingFlowOpen(true);
                  }}
                />
              ) : null}

              {bookingFlowOpen ? (
                <InChatBookingCard
                  key={bookingInitialService}
                  initialService={bookingInitialService}
                  onCancel={() => setBookingFlowOpen(false)}
                  onSuccess={({ service, startIso, name }) => {
                    setBookingFlowOpen(false);
                    setMessages((prev) => [
                      ...prev,
                      makeChatMessage(
                        "assistant",
                        `Perfetto ${name}! Ho confermato il tuo appuntamento per "${service}" (${formatConfirmedBookingDate(startIso)}). Ti aspettiamo in Via Plinio il Vecchio 72!`,
                      ),
                    ]);
                  }}
                />
              ) : null}

              {loading ? (
                <div className="max-w-[50%] border border-[var(--ink)]/15 bg-white">
                  <TypingIndicator />
                  <span className="sr-only">Plinio sta scrivendo</span>
                </div>
              ) : null}
            </div>

            <div className="shrink-0 border-t border-[var(--ink)]/15 bg-[var(--paper)]">
              <div className="space-y-3 px-3 py-3">
                <div className="flex gap-0 overflow-x-auto border border-[var(--ink)]/15">
                  {promptsForUi.map((prompt, i) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => {
                        const normalized = normalize(prompt);
                        if (normalized.includes("prenota") && normalized.includes("appuntamento")) {
                          setTiConvieneFlowOpen(false);
                          setBookingInitialService(inferBookingServiceFromContext(messages));
                          setBookingFlowOpen(true);
                          return;
                        }
                        if (
                          normalized.includes("bollett") &&
                          (normalized.includes("controll") ||
                            normalized.includes("analizz") ||
                            normalized.includes("verific") ||
                            normalized.includes("conviene"))
                        ) {
                          setBookingFlowOpen(false);
                          setTiConvieneFlowOpen(true);
                          return;
                        }
                        void sendMessage(prompt);
                      }}
                      className={`shrink-0 border-[var(--ink)]/10 px-3 py-2.5 text-left text-[11px] leading-snug text-[var(--ink)]/70 transition hover:bg-[var(--ink)] hover:text-white ${
                        i < promptsForUi.length - 1 ? "border-r" : ""
                      }`}
                    >
                      {prompt}
                    </button>
                  ))}
                </div>

                <form onSubmit={onSubmit} className="flex items-stretch gap-0 border border-[var(--ink)]">
                  <input
                    ref={inputRef}
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    placeholder="Scrivi la tua domanda…"
                    aria-label="Scrivi il tuo messaggio"
                    className="w-full bg-white px-4 py-3.5 text-sm text-[var(--ink)] outline-none placeholder:text-[var(--ink)]/35"
                  />
                  <button
                    type="submit"
                    disabled={loading || input.trim() === ""}
                    className="brutal-cta-ink flex shrink-0 items-center justify-center bg-[var(--ink)] px-5 text-white transition hover:bg-[#5E0ED7] disabled:opacity-40"
                    aria-label="Invia messaggio"
                    style={{ backgroundColor: input.trim() ? ACCENT : undefined }}
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                      <path
                        d="M8 14V2M8 2L3 7M8 2L13 7"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="square"
                        strokeLinejoin="miter"
                      />
                    </svg>
                  </button>
                </form>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-50 h-16 w-16 bg-transparent transition hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5E0ED7] sm:bottom-6 sm:right-6"
          aria-label="Apri assistente Plinio"
          aria-expanded={false}
          aria-haspopup="dialog"
        >
          <img
            src="/plinio-bot.png"
            alt=""
            aria-hidden="true"
            className="block h-full w-full object-contain drop-shadow-[0_14px_28px_rgba(8,47,73,0.42)]"
            draggable={false}
          />
        </button>
      ) : null}
    </>
  );
}
