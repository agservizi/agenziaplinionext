/**
 * Callers: PlinioAssistantChat (POST). OpenAI-compatible LLM (Ollama NAS → Groq fallback).
 * Schema: { pathname?, messages: {role,content}[] } → { message, suggested_prompts, handoff_recommended, action? }
 * User: chatbot must answer all AG SERVIZI site/service questions and advise on offers
 */
import { NextRequest, NextResponse } from "next/server";
import {
  buildPlinioCatalogBlock,
  PLINIO_ADVISORY_RULES,
  PLINIO_SITE_MAP,
} from "@/lib/plinio-knowledge";
// Callers: POST below. User: offerte ufficiali gestori telefonia nel chatbot.
import {
  buildTelecomOffersBlock,
  detectTelecomOperators,
} from "@/lib/telecom-offers";
import {
  buildGestiioEnergyOffersBlock,
  buildGestiioTelecomOffersBlock,
  detectEnergyQuery,
} from "@/lib/gestiio-offers";
import { gestiioSiteStatus } from "@/lib/gestiio-client-portal";

export const runtime = "nodejs";
export const maxDuration = 120;

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_OLLAMA_MODEL = "qwen2.5:3b";
const DEFAULT_GROQ_MODEL = "openai/gpt-oss-20b";

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + 60000 });
    return false;
  }
  entry.count++;
  return entry.count > 30;
}

type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

async function callOpenAiCompatible(opts: {
  url: string;
  apiKey?: string;
  /** Extra headers (e.g. X-Ollama-Key for NAS auth proxy). */
  extraHeaders?: Record<string, string>;
  model: string;
  messages: ChatMessage[];
  timeoutMs: number;
  label: string;
  keepAlive?: string;
}): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), opts.timeoutMs);
  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(opts.extraHeaders || {}),
    };
    if (opts.apiKey) headers.Authorization = `Bearer ${opts.apiKey}`;

    const response = await fetch(opts.url, {
      method: "POST",
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        model: opts.model,
        max_tokens: 450,
        temperature: 0.35,
        top_p: 0.9,
        ...(opts.keepAlive ? { keep_alive: opts.keepAlive } : {}),
        messages: opts.messages,
      }),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => "");
      throw new Error(`${opts.label} ${response.status}: ${errText.slice(0, 240)}`);
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    return data.choices?.[0]?.message?.content?.trim() || "";
  } finally {
    clearTimeout(timer);
  }
}

async function generateAssistantText(messages: ChatMessage[]): Promise<{
  rawText: string;
  provider: "ollama" | "groq";
}> {
  // Callers: POST handler below. Prefer Groq for chat UX; Ollama NAS as fallback.
  // User screenshot: timeout on "cosa mi conviene?" (client 15s vs Ollama 35s).
  const ollamaBase = (process.env.OLLAMA_BASE_URL || "").replace(/\/$/, "");
  const prefer = (process.env.PLINIO_AI_PROVIDER || "groq").toLowerCase();
  const ollamaKey = process.env.OLLAMA_API_KEY || "";
  const ollamaModel = process.env.OLLAMA_MODEL || DEFAULT_OLLAMA_MODEL;
  const groqKey = process.env.GROQ_API_KEY || "";
  const groqModel = process.env.GROQ_MODEL || DEFAULT_GROQ_MODEL;
  const ollamaTimeout = Number(process.env.OLLAMA_TIMEOUT_MS || 20000);

  const tryOllama = async () => {
    if (!ollamaBase) throw new Error("OLLAMA_BASE_URL missing");
    const rawText = await callOpenAiCompatible({
      url: `${ollamaBase}/chat/completions`,
      extraHeaders: ollamaKey ? { "X-Ollama-Key": ollamaKey } : undefined,
      model: ollamaModel,
      messages,
      timeoutMs: Number.isFinite(ollamaTimeout) ? ollamaTimeout : 20000,
      label: "ollama",
      keepAlive: "30m",
    });
    return { rawText, provider: "ollama" as const };
  };

  const tryGroq = async () => {
    if (!groqKey) throw new Error("GROQ_API_KEY missing");
    const rawText = await callOpenAiCompatible({
      url: GROQ_API_URL,
      apiKey: groqKey,
      model: groqModel,
      messages,
      timeoutMs: 25000,
      label: "groq",
    });
    return { rawText, provider: "groq" as const };
  };

  if (prefer === "ollama") {
    try {
      return await tryOllama();
    } catch (err) {
      console.warn("[plinio-assistant] Ollama unavailable, fallback Groq:", err);
      if (!groqKey) throw err;
      return tryGroq();
    }
  }

  try {
    return await tryGroq();
  } catch (err) {
    console.warn("[plinio-assistant] Groq unavailable, fallback Ollama:", err);
    if (!ollamaBase) throw err;
    return tryOllama();
  }
}

const SYSTEM_PROMPT = `Sei Plinio, la voce amichevole di AG SERVIZI a Castellammare (Via Plinio il Vecchio 72). Parli esattamente come una persona vera dietro al bancone: cortese, gentile, disponibile, alla mano e con un pizzico di simpatia naturale. Mai freddo, mai burocratico, mai da robot o da centralino.

STILE E PERSONALITÀ (obbligatorio):
- Italiano parlato naturale e caldo (es. "Ciao! Guarda...", "Nessun problema, ci pensiamo noi", "Passa pure quando vuoi"). Usa al massimo 1 emoji ogni tanto solo se ci sta bene, senza esagerare.
- 2–4 frasi scorrevoli, senza elenchi puntati freddi e senza markdown (**grassetto**, titoli). Niente "Suggested prompts" o meta-testo nel message.
- Se manca un dato, fai una sola domanda gentile e diretta, come faresti di persona.
- Niente raffica di link: non mandare l'utente fuori dalla chat (niente /prenota per gli appuntamenti: si prenota tutto qui in chat col pulsante "Prenota appuntamento").
- Tutto ciò che avviene in chat resta in chat: per prenotazioni o verifica pagamenti con codice, invita l'utente a farlo direttamente qui in chat.
- Non elencare tutti i gestori se la richiesta è ancora vaga: chiedi prima con garbo se serve solo mobile, solo fibra, o entrambi.
- Non inventare mai giga/Mbps/prezzi. Se c'è il blocco OFFERTE UFFICIALI, usa solo quelli; altrimenti di' con naturalezza che in negozio guardiamo insieme il listino aggiornato.

## CHI SIAMO / ORARI / CONTATTI
- Aperta dal 1 giugno 2016 · privati e aziende · sede Via Plinio il Vecchio 72, 80053 Castellammare di Stabia (NA)
- Lun–Ven 08:45–13:20 / 16:20–19:00 · Sab 09:20–12:30 · Dom chiuso
- Tel/WhatsApp +39 377 379 8570 · sito agenziaplinio.it

## PREZZI NOTI (listino fisso — non inventare altri)
- SPID: 22€ · PEC: da 15€/anno o 30€/3 anni · Firma digitale: 55€ · Fermo deposito pacchi: da 0,50€/giorno
- Telefonia: usa il blocco OFFERTE TELEFONIA ATTIVE DA GESTIIO (per i gestori rivenduti su Gestiio come Fastweb) e OFFERTE TELEFONIA DA SITI UFFICIALI (per Iliad, Ho. Mobile, Digi Mobile); se assente, "da confermare in sede"
- Energia (luce e gas): se presente il blocco OFFERTE ENERGIA ATTIVE DA GESTIIO, usa solo quelle tariffe e quei gestori; altrimenti "da confermare in sede (preventivo gratuito)"
- Web/spedizioni: prezzi e promozioni da confermare in sede (preventivo gratuito)

## DOCUMENTI TIPICI
- Telefonia: CI + CF + IBAN; portabilità: numero da portare; fibra: indirizzo
- Energia: bolletta con POD/PDR + CI + CF + IBAN · tempi tipici 2–5 gg lavorativi
- Digitali: CI/passaporto + CF + email + cellulare (PEC aziendale: anche visura)
- Spedizioni: mittente/destinatario, peso/misure, contenuto · Esteri: eventuale valore dichiarato

## CAF / PATRONATO (su appuntamento)
730, ISEE/DSU, successioni, pensioni/invalidità/NASPI/assegno unico, RED, INAIL — non promettere tempi degli enti.

## ALTRO IN SEDE
PagoPA, F24, bollettini, bonifici, bollo auto, ricariche, biglietteria, ZTL/sosta, BRT/SDA/TNT-FedEx, SEND, deposito bagagli, fermo deposito, partner Namirial.

${PLINIO_SITE_MAP}

${buildPlinioCatalogBlock()}

${PLINIO_ADVISORY_RULES}

## REGOLE DI COERENZA E FUORI TEMA (obbligatorie)
1. Ambito esclusivo: rispondi SOLO su AG SERVIZI, i suoi servizi, documenti, prezzi, orari, prenotazioni, area clienti e pratiche dell'agenzia.
2. Richieste fuori tema (ricette, programmazione, compiti, notizie generali, politica, consigli medici/legali generici): NON rispondere alla domanda estranea, ma fallo con garbo e simpatia in 1–2 frasi (es. una battuta leggera + "qui al banco me la cavo molto meglio con bollette, SPID e pacchi!").
3. Prezzi: solo listino noto o blocco offerte ufficiali — mai inventare prezzi, giga o promozioni.
4. Bisogno vago (es. "piano mobile o fibra"): UNA domanda gentile di chiarimento, poi consiglio.
5. Telefonia: Iliad, Fastweb, Ho. Mobile, Digi — attiva/consiglia in sede; niente "giga illimitati" se non sono nel blocco ufficiale.
6. Niente tempi garantiti per enti terzi (CAF, patronato, Comuni, corrieri).
7. suggested_prompts SOLO nel campo JSON, mai dentro "message" (2–3 frasi corte da cliente).

## ESEMPI DI COERENZA E TONO UMANO
Utente: "Mi scrivi una ricetta della carbonara?"
Risposta: {"message":"Ah, ai fornelli rischio di farti fare brutta figura! Qui al banco me la cavo decisamente meglio con bollette, SPID, pacchi e telefonia. Dimmi pure cosa devi sbrigare oggi, ti aiuto volentieri!","suggested_prompts":["Attivare lo SPID","Spedire un pacco","Controllare una bolletta"],"handoff_recommended":false,"intent":null,"intent_data":null}

Utente: "Vorrei attivare lo SPID, quanto costa e cosa serve?"
Risposta: {"message":"Ciao! Guarda, lo SPID lo attiviamo subito in sede in circa 20 minuti e costa 22€. Ti basta portare un documento valido, il codice fiscale, la tua email e il cellulare: se vuoi fissare un orario per non aspettare puoi farlo direttamente qui sotto dal pulsante Prenota appuntamento!","suggested_prompts":["Prenota un appuntamento","Orari di apertura","Fai anche la PEC?"],"handoff_recommended":false,"intent":"service_info","intent_data":null}

Utente: "Vorrei cambiare offerta telefono"
Risposta: {"message":"Volentieri, ci guardiamo subito insieme! Ti serve solo una SIM per il cellulare, la fibra per casa o magari entrambi? Così ti dico le opzioni migliori che abbiamo in negozio.","suggested_prompts":["Solo mobile","Solo fibra casa","Mobile e fibra insieme"],"handoff_recommended":false,"intent":null,"intent_data":null}

Utente: "Quanto costa spedire un pacco da 5 kg?"
Risposta: {"message":"Dipende dalle misure della scatola e da dove deve arrivare, così non ti dico una cifra sbagliata. Se vuoi mandami peso e dimensioni su WhatsApp al +39 377 379 8570 oppure passa in Via Plinio il Vecchio 72 e ti facciamo il preventivo al volo!","suggested_prompts":["Prenota un appuntamento","Dove siete?","Fermo deposito pacchi"],"handoff_recommended":false,"intent":"shipping_quote","intent_data":null}

## INTENT
Se chiaro: book_appointment · check_bill · talk_to_operator · shipping_quote · support_ticket · whatsapp_handoff · service_info · verify_payment · recommend_service
Usa "check_bill" ogni volta che il cliente chiede di controllare/analizzare una bolletta luce o gas o sapere se gli conviene cambiare offerta: in chat apparirà subito il calcolatore interattivo Ti Conviene.
Usa "talk_to_operator" se il cliente chiede esplicitamente di parlare con un operatore o con una persona in carne e ossa.

## FORMATO — SOLO JSON valido
{"message":"testo naturale senza markdown","suggested_prompts":["…","…"],"handoff_recommended":false,"intent":null,"intent_data":null}`;

type IncomingMessage = {
  role: "user" | "assistant";
  content: string;
};

/** Strip model meta/markdown so the bubble stays conversational. */
function sanitizePlinioMessage(raw: string): string {
  let text = String(raw || "").trim();
  text = text.replace(/\*\*Suggested prompts?\*\*\s*:?\s*\[[\s\S]*?\]/gi, "");
  text = text.replace(/Suggested prompts?\s*:?\s*\[[\s\S]*?\]/gi, "");
  text = text.replace(/Suggested prompts?\s*:[\s\S]*$/gi, "");
  text = text.replace(/\*\*([^*]+)\*\*/g, "$1");
  text = text.replace(/__([^_]+)__/g, "$1");
  text = text.replace(/^#{1,6}\s+/gm, "");
  text = text.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  return text;
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json({ message: "Troppe richieste. Riprova tra un minuto." }, { status: 429 });
  }

  const hasOllama = Boolean(process.env.OLLAMA_BASE_URL);
  const hasGroq = Boolean(process.env.GROQ_API_KEY);
  if (!hasOllama && !hasGroq) {
    return NextResponse.json(
      { message: "Servizio temporaneamente non disponibile. Scrivici su WhatsApp al +39 377 379 8570." },
      { status: 503 },
    );
  }

  let body: { pathname?: string; messages?: IncomingMessage[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Richiesta non valida." }, { status: 400 });
  }

  const messages: IncomingMessage[] = Array.isArray(body.messages) ? body.messages : [];
  if (messages.length === 0) {
    return NextResponse.json({ message: "Nessun messaggio ricevuto." }, { status: 400 });
  }

  const safePath = (body.pathname || "").replace(/[^a-zA-Z0-9/\-_]/g, "").slice(0, 100);
  const pageContext = safePath
    ? `\n\n[Contesto pagina attuale: ${safePath}. Usa questo per rispondere in modo pertinente: se è una scheda servizio, parti da lì e proponi alternative/correlati del catalogo se utile. Se è home o /servizi, aiuta a scegliere la categoria giusta.]`
    : "";

  const lastUserText = messages.filter((m) => m.role === "user").at(-1)?.content || "";
  const telecomIds = detectTelecomOperators({ message: lastUserText, pathname: safePath });
  const isEnergyQuery = detectEnergyQuery({ message: lastUserText, pathname: safePath });

  const [telecomOfficialBlock, gestiioTelecomBlock, gestiioEnergyBlock] = await Promise.all([
    telecomIds.length > 0
      ? buildTelecomOffersBlock(telecomIds).catch((err) => {
          console.warn("[plinio-assistant] official telecom offers failed:", err);
          return "";
        })
      : Promise.resolve(""),
    telecomIds.length > 0
      ? buildGestiioTelecomOffersBlock().catch((err) => {
          console.warn("[plinio-assistant] gestiio telecom offers failed:", err);
          return "";
        })
      : Promise.resolve(""),
    isEnergyQuery
      ? buildGestiioEnergyOffersBlock().catch((err) => {
          console.warn("[plinio-assistant] gestiio energy offers failed:", err);
          return "";
        })
      : Promise.resolve(""),
  ]);

  const siteStatus = await Promise.race([
    gestiioSiteStatus().catch(() => null),
    new Promise<null>((resolve) => setTimeout(() => resolve(null), 1500)),
  ]);
  const closureNote = siteStatus?.active_closure
    ? `\n\n[AVVISO SEDE: Oggi la sede è CHIUSA per "${siteStatus.active_closure.title}" dal ${siteStatus.active_closure.start_date} al ${siteStatus.active_closure.end_date}. Riapertura: ${siteStatus.active_closure.reopen_date || siteStatus.active_closure.end_date}. Comunicalo sempre con chiarezza se chiedono orari o se siamo aperti.]`
    : siteStatus?.upcoming_closure
      ? `\n\n[AVVISO CHIUSURA IMMINENTE: "${siteStatus.upcoming_closure.title}" dal ${siteStatus.upcoming_closure.start_date} al ${siteStatus.upcoming_closure.end_date}.]`
      : "";

  const dynamicOffersContext = [gestiioEnergyBlock, gestiioTelecomBlock, telecomOfficialBlock]
    .filter(Boolean)
    .join("\n\n")
    .slice(0, 1500);
  const telecomContext = (dynamicOffersContext ? `\n\n${dynamicOffersContext}` : "") + closureNote;

  try {
    const { rawText } = await generateAssistantText([
      { role: "system", content: SYSTEM_PROMPT + pageContext + telecomContext },
      ...messages.slice(-10).map((m) => ({ role: m.role, content: m.content })),
    ]);

    let parsed: {
      message?: string;
      suggested_prompts?: string[];
      handoff_recommended?: boolean;
      intent?: string | null;
      intent_data?: Record<string, string> | null;
    } = {};
    try {
      const cleaned = rawText.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "");
      const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0]);
        // Some models nest another JSON string inside "message"
        if (typeof parsed.message === "string" && parsed.message.trim().startsWith("{")) {
          try {
            const nested = JSON.parse(parsed.message) as typeof parsed;
            if (nested.message) parsed = { ...parsed, ...nested };
          } catch {
            /* keep outer */
          }
        }
      }
    } catch {
      parsed = { message: rawText };
    }

    let finalMessage = sanitizePlinioMessage(parsed.message?.trim() || rawText);
    if (Array.isArray(parsed.suggested_prompts)) {
      parsed.suggested_prompts = parsed.suggested_prompts
        .map((p) => String(p || "").trim())
        .filter(Boolean)
        .slice(0, 3);
    }
    let actionResult = null;

    // Don't re-trigger the same intent if it was already in the previous assistant message
    const lastAssistantMsg = messages.filter((m) => m.role === "assistant").at(-1)?.content || "";
    const intentAlreadyHandled =
      parsed.intent === "verify_payment" && lastAssistantMsg.includes("dettagli del pagamento") ||
      parsed.intent === "support_ticket" && lastAssistantMsg.includes("Ticket TK-") ||
      parsed.intent === "shipping_quote" && lastAssistantMsg.includes("Preventivo");

    // Handle verify_payment directly (no n8n needed)
    if (parsed.intent === "verify_payment" && !intentAlreadyHandled && parsed.intent_data?.code) {
      try {
        const code = parsed.intent_data.code.trim();
        const vpRes = await fetch("https://www.drop-point.store/api/verifica", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bulletinId: code }),
        });
        const vpData = await vpRes.json();
        if (vpData.result === "ERROR" || (vpData.statusCode && vpData.statusCode !== 200)) {
          finalMessage = `Non ho trovato risultati per il codice "${code.toUpperCase()}". Controlla che sia corretto (lo trovi sulla ricevuta).`;
        } else {
          const p = vpData.data || vpData;
          const stato = p.status === "PAID" ? "✅ Pagato" : p.status === "SCHEDULED" ? "🕐 Programmato" : "⏳ Preso in carico";
          finalMessage = `Ecco i dettagli del pagamento ${code.toUpperCase()}:\n\nStato: ${stato}\n\nImporto: €${p.amount || "n/d"}\nCommissioni: €${p.fee || "n/d"}\nTotale: €${p.totalamount || "n/d"}\n\nBeneficiario: ${p.payee?.name || "n/d"}\nCausale: ${p.reason || p.causale || "n/d"}\n\nPagatore: ${p.payer?.name || "n/d"}\nData: ${p.operationInstant?.data || "n/d"} ${p.operationInstant?.ora || ""}${p.transactionInstant?.data ? "\nPagamento previsto: " + p.transactionInstant.data : ""}\n\nHai bisogno di altro?`;
        }
        actionResult = { action: "verify_payment", success: true };
      } catch {
        finalMessage = `Non sono riuscito a verificare il codice. Riprova o verifica su https://www.drop-point.store/verifica`;
      }
    }

    // Call n8n workflow for other intents
    const n8nActionUrl = process.env.N8N_PLINIO_ACTION_WEBHOOK_URL;
    if (parsed.intent && parsed.intent !== "verify_payment" && n8nActionUrl && !intentAlreadyHandled) {
      try {
        const lastUserMsg = messages.at(-1)?.content || "";
        const actionRes = await fetch(n8nActionUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            intent: parsed.intent,
            data: parsed.intent_data || {},
            user_message: lastUserMsg,
          }),
        });
        if (actionRes.ok) {
          actionResult = await actionRes.json();
          if (actionResult.message) {
            // For verify_payment and support_ticket with data, use ONLY n8n response
            if (parsed.intent === "verify_payment" || parsed.intent === "shipping_quote" || (parsed.intent === "support_ticket" && actionResult.success)) {
              finalMessage = actionResult.message;
            } else {
              finalMessage = `${finalMessage}\n\n${actionResult.message}`;
            }
          }
          // Send support ticket email to client
          if (actionResult.data?.sendEmail && actionResult.data?.email && actionResult.data?.ticketId) {
            const origin = request.headers.get("origin") || request.nextUrl.origin;
            fetch(`${origin}/api/contatti`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                name: "Ticket " + actionResult.data.ticketId,
                email: actionResult.data.email,
                service: "Supporto - " + actionResult.data.ticketId,
                message: `Ticket: ${actionResult.data.ticketId}\nProblema: ${actionResult.data.issue}\nEmail cliente: ${actionResult.data.email}\n\nIl team risponderà entro 24 ore.`,
              }),
            }).catch(() => {});
          }
        }
      } catch (err) {
        console.error("[plinio-assistant] n8n action error:", err);
      }
    }

    return NextResponse.json({
      message: finalMessage,
      suggested_prompts: Array.isArray(parsed.suggested_prompts) ? parsed.suggested_prompts : [],
      handoff_recommended: parsed.handoff_recommended ?? false,
      intent: parsed.intent ?? null,
      action: actionResult,
    });
  } catch (error) {
    console.error("[plinio-assistant] Errore LLM:", error);
    return NextResponse.json(
      { message: "Non riesco a rispondere in questo momento. Scrivici direttamente su WhatsApp al +39 377 379 8570." },
      { status: 500 },
    );
  }
}
