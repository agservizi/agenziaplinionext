/**
 * Callers: src/app/api/public/plinio-assistant/route.ts (inject before LLM).
 * Affected API: POST /api/public/plinio-assistant — adds telecom offers context.
 * Schema: OperatorId + TelecomOfferLine {name,priceMonthly,data,voiceSms,notes?,url}.
 * User verbatim: "fai in modo che il chatbot per questi gestori individua le offerte dai siti ufficiali per restituire un informazione corretta e dettagliata"
 */
export type TelecomOperatorId = "iliad" | "fastweb" | "ho-mobile" | "digi-mobile";

export type TelecomOfferLine = {
  name: string;
  priceMonthly: string;
  data: string;
  voiceSms: string;
  notes?: string;
  url: string;
};

type OperatorConfig = {
  id: TelecomOperatorId;
  title: string;
  sitePath: string;
  aliases: RegExp;
  officialPages: string[];
  seedOffers: TelecomOfferLine[];
};

const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const FETCH_TIMEOUT_MS = 2500;
const MAX_CHARS_PER_OPERATOR = 1600;
const LIVE_BUDGET_MS = 3500;
const OFFICIAL_LIVE_OPERATORS = new Set<TelecomOperatorId>(["iliad", "ho-mobile", "digi-mobile"]);

type CacheEntry = { at: number; text: string; hash?: string };
const pageCache = new Map<string, CacheEntry>();
const operatorOfferHash = new Map<TelecomOperatorId, string>();

export const TELECOM_OPERATORS: OperatorConfig[] = [
  {
    id: "iliad",
    title: "Iliad",
    sitePath: "iliad-space",
    aliases: /\biliad\b/i,
    officialPages: [
      "https://www.iliad.it/offerte-iliad-mobile.html",
      "https://www.iliad.it/offerta-iliad-giga150-799.html",
      "https://www.iliad.it/offerta-iliad-giga200-999.html",
      "https://www.iliad.it/offerta-iliad-giga250-1199.html",
      "https://www.iliad.it/offerte-iliad-fibra.html",
    ],
    seedOffers: [
      {
        name: "GIGA 150",
        priceMonthly: "7,99€/mese",
        data: "150 GB 4G/4G+",
        voiceSms: "Minuti e SMS illimitati IT + UE; +12 GB roaming UE",
        notes: "Attivazione SIM 9,99€. Senza 5G su questa fascia.",
        url: "https://www.iliad.it/offerta-iliad-giga150-799.html",
      },
      {
        name: "GIGA 200",
        priceMonthly: "9,99€/mese",
        data: "200 GB 4G/4G+/5G (dove coperto)",
        voiceSms: "Minuti e SMS illimitati IT + UE; +15 GB roaming UE",
        notes: "Attivazione SIM 9,99€. Extra dati 0,90€/100MB dopo soglia (con consenso).",
        url: "https://www.iliad.it/offerta-iliad-giga200-999.html",
      },
      {
        name: "GIGA 250",
        priceMonthly: "11,99€/mese",
        data: "250 GB 4G/4G+/5G (dove coperto)",
        voiceSms: "Minuti e SMS illimitati IT + UE; +18 GB roaming UE",
        notes: "Attivazione SIM 9,99€.",
        url: "https://www.iliad.it/offerta-iliad-giga250-1199.html",
      },
    ],
  },
  {
    id: "fastweb",
    title: "Fastweb",
    sitePath: "fastweb",
    aliases: /\bfastweb\b/i,
    officialPages: [
      "https://www.fastweb.it/adsl-fibra-ottica/offerta-mobile/",
      "https://www.fastweb.it/adsl-fibra-ottica/fastweb-mobile-start/",
      "https://www.fastweb.it/adsl-fibra-ottica/fastweb-mobile-pro/",
      "https://www.fastweb.it/adsl-fibra-ottica/fastweb-mobile-ultra/",
      "https://www.fastweb.it/internet-casa/",
    ],
    seedOffers: [
      {
        name: "Fastweb Mobile Start",
        priceMonthly: "9,95€/mese",
        data: "150 GB anche in 5G; 32 GB roaming UE",
        voiceSms: "Minuti illimitati nazionali; 200 SMS",
        notes: "Contributo SIM/eSIM 10€; spedizione gratis; WiFi-Calling.",
        url: "https://www.fastweb.it/adsl-fibra-ottica/fastweb-mobile-start/",
      },
      {
        name: "Fastweb Mobile Pro",
        priceMonthly: "11,95€/mese",
        data: "250 GB anche in 5G; 45 GB roaming UE",
        voiceSms: "Minuti illimitati nazionali; 200 SMS",
        notes: "Contributo SIM/eSIM 10€; spesso la più venduta sul sito ufficiale.",
        url: "https://www.fastweb.it/adsl-fibra-ottica/fastweb-mobile-pro/",
      },
      {
        name: "Fastweb Mobile Ultra",
        priceMonthly: "19,95€/mese",
        data: "GB illimitati anche in 5G; roaming UE illimitato + 5 GB extra UE",
        voiceSms: "Minuti illimitati nazionali; 200 SMS",
        notes: "Contributo SIM/eSIM 10€; include Fastweb Protect / vantaggi Club.",
        url: "https://www.fastweb.it/adsl-fibra-ottica/fastweb-mobile-ultra/",
      },
    ],
  },
  {
    id: "ho-mobile",
    title: "Ho. Mobile",
    sitePath: "ho-mobile",
    aliases: /\bho\.?\s*mobile\b|\bho\.\b(?!\w)/i,
    officialPages: [
      "https://www.ho-mobile.it/tutte-le-offerte",
      "https://www.ho-mobile.it/offerta-9-95-150-5g-ga",
      "https://www.ho-mobile.it/offerta-6-95-150-mnp",
      "https://www.ho-mobile.it/offerta-11-95-250-5g-mnp",
      "https://www.ho-mobile.it/",
    ],
    seedOffers: [
      {
        name: "Nuova SIM 150 GB 5G",
        priceMonthly: "9,95€/mese",
        data: "150 GB in 5G (fino a 2 Gbps dove coperto)",
        voiceSms: "Minuti illimitati; 200 SMS",
        notes: "Attivazione tipica 2,99€; SIM gratis; prima ricarica 10€ (scala il rinnovo).",
        url: "https://www.ho-mobile.it/offerta-9-95-150-5g-ga",
      },
      {
        name: "Portabilità 150 GB 5G",
        priceMonthly: "6,95€/mese",
        data: "150 GB in 5G (velocità max offerta 60 Mbps su questa promo)",
        voiceSms: "Minuti illimitati; 200 SMS",
        notes: "Attivazione da 2,99€ in base all'operatore di provenienza; prima ricarica 7€.",
        url: "https://www.ho-mobile.it/offerta-6-95-150-mnp",
      },
      {
        name: "Portabilità 250 GB 5G",
        priceMonthly: "11,95€/mese",
        data: "250 GB in 5G (fino a 2 Gbps dove coperto)",
        voiceSms: "Minuti illimitati; 200 SMS",
        notes: "Attivazione da 2,99€; prima ricarica 12€; assistenza WhatsApp inclusa.",
        url: "https://www.ho-mobile.it/offerta-11-95-250-5g-mnp",
      },
    ],
  },
  {
    id: "digi-mobile",
    title: "Digi Mobile",
    sitePath: "digi-mobile",
    aliases: /\bdigi(\s|-)?mobil(e)?\b|\bdigi\b(?!\s*energy)/i,
    officialPages: [
      "https://www.digi.it/it/offerte",
      "https://www.digi.it/it/mobile",
      "https://www.digimobil.it/offerte/",
      "https://www.digimobil.it/en/offerte/illimitato-8/",
    ],
    seedOffers: [
      {
        name: "Illimitato 5",
        priceMonthly: "5€/mese",
        data: "30 GB 4G (fino a 60 Mbps)",
        voiceSms: "Minuti illimitati nazionali; 10 SMS nazionali",
        notes: "Attivabile online/negozio. Online: spesso ~20€ iniziali (SIM+spedizione).",
        url: "https://www.digi.it/it/offerte",
      },
      {
        name: "Illimitato 6",
        priceMonthly: "6€/mese",
        data: "50 GB 4G (fino a 60 Mbps)",
        voiceSms: "Minuti illimitati nazionali; 10 SMS; minuti internazionali inclusi (plafond)",
        notes: "Fonte listino Digi / Digi Mobil ufficiale.",
        url: "https://www.digi.it/it/mobile",
      },
      {
        name: "Illimitato 8",
        priceMonthly: "8€/mese",
        data: "100 GB 4G (fino a 60 Mbps)",
        voiceSms: "Minuti illimitati nazionali; 10 SMS; 300 min internazionali tipici",
        notes: "Dettaglio: digimobil.it/en/offerte/illimitato-8/",
        url: "https://www.digimobil.it/en/offerte/illimitato-8/",
      },
    ],
  },
];

function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&euro;/gi, "€")
    .replace(/&#8364;/g, "€")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function extractOfferishLines(text: string): string[] {
  const sentences = text
    .split(/(?<=[.!?€])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const scored = sentences
    .map((s) => {
      let score = 0;
      if (/\d+[.,]?\d*\s*€|\€\s*\d+/i.test(s)) score += 3;
      if (/\b\d+\s*(gb|giga)\b/i.test(s)) score += 3;
      if (/\b(mese|mensile|al mese|attivazione|portabilit|sim|esim|5g|minuti|sms|roaming)\b/i.test(s))
        score += 1;
      if (s.length > 220) score -= 1;
      return { s, score };
    })
    .filter((x) => x.score >= 3 && x.s.length >= 12 && x.s.length <= 280)
    .sort((a, b) => b.score - a.score);

  const uniq: string[] = [];
  for (const { s } of scored) {
    if (uniq.some((u) => u.includes(s.slice(0, 40)) || s.includes(u.slice(0, 40)))) continue;
    uniq.push(s);
    if (uniq.length >= 14) break;
  }
  return uniq;
}

async function fetchPageText(url: string): Promise<string> {
  const cached = pageCache.get(url);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) return cached.text;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; AGServiziPlinio/1.0; +https://agenziaplinio.it) AppleWebKit/537.36 Chrome/120.0.0.0",
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "it-IT,it;q=0.9,en;q=0.5",
      },
      next: { revalidate: 21600 },
    } as RequestInit);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();
    const text = stripHtml(html).slice(0, 40000);
    pageCache.set(url, { at: Date.now(), text });
    return text;
  } catch {
    pageCache.set(url, { at: Date.now(), text: "" });
    return "";
  } finally {
    clearTimeout(timer);
  }
}

function formatSeedOffers(op: OperatorConfig): string {
  return op.seedOffers
    .map(
      (o) =>
        `- ${o.name}: ${o.priceMonthly} · ${o.data} · ${o.voiceSms}${o.notes ? ` · ${o.notes}` : ""} · fonte ${o.url}`,
    )
    .join("\n");
}

async function liveSnippetForOperator(
  op: OperatorConfig,
  forceRefresh = false,
): Promise<{
  live: string;
  sources: string[];
  changed: boolean;
}> {
  // Fetch primary official page; cache keeps results for CACHE_TTL_MS (6h).
  const url = op.officialPages[0];
  if (!url) return { live: "", sources: [], changed: false };
  if (forceRefresh) {
    pageCache.delete(url);
  }
  const text = await fetchPageText(url);
  if (!text || text.length < 80) return { live: "", sources: [], changed: false };
  const lines = extractOfferishLines(text);
  if (lines.length === 0) return { live: "", sources: [], changed: false };
  const live = lines
    .slice(0, 8)
    .map((l) => `• ${l}`)
    .join("\n")
    .slice(0, MAX_CHARS_PER_OPERATOR);

  const prevHash = operatorOfferHash.get(op.id);
  const changed = Boolean(prevHash && prevHash !== live);
  if (changed) {
    console.info(`[telecom-offers] Cambio offerte rilevato sul sito ufficiale ${op.title} (${url})`);
  }
  operatorOfferHash.set(op.id, live);

  return {
    live,
    sources: [url],
    changed,
  };
}

export async function refreshOfficialTelecomOffers(forceRefresh = true) {
  const targetOps = TELECOM_OPERATORS.filter((op) => OFFICIAL_LIVE_OPERATORS.has(op.id));
  const results = await Promise.all(
    targetOps.map(async (op) => {
      const res = await liveSnippetForOperator(op, forceRefresh);
      return {
        id: op.id,
        title: op.title,
        source: res.sources[0] || op.officialPages[0] || null,
        changed: res.changed,
        hasLiveData: Boolean(res.live),
      };
    }),
  );
  return {
    checkedAt: new Date().toISOString(),
    operators: results,
  };
}

export function detectTelecomOperators(input: {
  message?: string;
  pathname?: string;
}): TelecomOperatorId[] {
  const msg = `${input.message || ""} ${input.pathname || ""}`;
  const path = (input.pathname || "").toLowerCase();
  const found = new Set<TelecomOperatorId>();

  for (const op of TELECOM_OPERATORS) {
    if (op.aliases.test(msg)) found.add(op.id);
    if (path.includes(`/telefonia/${op.sitePath}`)) found.add(op.id);
  }

  if (
    found.size === 0 &&
    (/\b(telefonia|offerta|offerte|gestore|operator[ei]|sim|portabilit|giga|piano\s+mobile|mobile|fibra|fisso)\b/i.test(
      msg,
    ) ||
      /\/servizi\/telefonia/.test(path))
  ) {
    return TELECOM_OPERATORS.map((o) => o.id);
  }

  return [...found];
}

export async function buildTelecomOffersBlock(operatorIds: TelecomOperatorId[]): Promise<string> {
  if (operatorIds.length === 0) return "";

  const ops = operatorIds
    .map((id) => TELECOM_OPERATORS.find((o) => o.id === id))
    .filter((o): o is OperatorConfig => Boolean(o));

  const parts: string[] = [
    "## OFFERTE TELEFONIA DA SITI UFFICIALI",
    "Usa SOLO questi piani/prezzi. Vietato inventare giga illimitati o Mbps non presenti qui.",
    "Se la domanda è vaga (mobile o fibra?): prima chiedi cosa serve, poi cita al massimo 1–2 piani rilevanti in prosa naturale (senza markdown).",
    "Attivazione in sede AG SERVIZI; copertura e portabilità si verificano insieme.",
  ];

  for (const op of ops) {
    parts.push(`### ${op.title} (/servizi/telefonia/${op.sitePath})`);
    parts.push(`Snapshot ufficiale:\n${formatSeedOffers(op)}`);
  }

  // Live enrichment enabled by default for Iliad, Ho. Mobile, and Digi Mobile
  // (periodic 6h cache + change detection). Set TELECOM_OFFERS_LIVE=0 to disable.
  const liveDisabled =
    String(process.env.TELECOM_OFFERS_LIVE || "").trim().toLowerCase() === "0" ||
    String(process.env.TELECOM_OFFERS_LIVE || "").trim().toLowerCase() === "false";

  const liveOps = ops.filter((op) => OFFICIAL_LIVE_OPERATORS.has(op.id));

  if (!liveDisabled && liveOps.length > 0) {
    try {
      const liveParts = await Promise.race([
        Promise.all(liveOps.map((op) => liveSnippetForOperator(op))).then((rows) =>
          rows
            .map((row, i) =>
              row.live
                ? `Live sito ufficiale ${liveOps[i].title} (${row.sources.join(", ")}):\n${row.live}`
                : "",
            )
            .filter(Boolean),
        ),
        new Promise<string[]>((resolve) =>
          setTimeout(() => resolve([]), LIVE_BUDGET_MS),
        ),
      ]);
      if (liveParts.length > 0) {
        parts.push("### Aggiornamenti live da siti ufficiali (controllo periodico 6h)\n" + liveParts.join("\n\n"));
      }
    } catch {
      /* seed only */
    }
  }

  return parts.join("\n\n");
}
