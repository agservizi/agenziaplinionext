import {
  gestiioCatalogEnergiaGestori,
  gestiioCatalogEnergiaOfferte,
  gestiioCatalogTelefoniaOfferte,
  gestiioCatalogTelefoniaTipi,
  type GestiioEnergiaOfferta,
  type GestiioTelefoniaOfferta,
} from "@/lib/gestiio-client-portal";

const GESTIIO_CATALOG_TTL_MS = 15 * 60 * 1000;
const GESTIIO_FETCH_TIMEOUT_MS = 2800;

let energiaCache: {
  at: number;
  gestori: Array<{ id: number; nome: string }>;
  offerte: GestiioEnergiaOfferta[];
} | null = null;

let telefoniaCache: {
  at: number;
  tipi: Array<{
    id: number;
    nome: string;
    gestore_id?: number | null;
    gestore_nome?: string | null;
    label: string;
  }>;
  offerte: GestiioTelefoniaOfferta[];
} | null = null;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(`gestiio timeout after ${ms}ms`)), ms),
    ),
  ]);
}

export function detectEnergyQuery(input: {
  message?: string;
  pathname?: string;
}): boolean {
  const text = `${input.message || ""} ${input.pathname || ""}`;
  return /\b(energi[ae]|luce|gas|bollett[ae]|fornitor[ei]|enel|a2a|plenitude|sentra|fastweb\s*energia|pod|pdr|kwh|smc|pun|psv|voltura|subentro)\b/i.test(
    text,
  ) || /\/servizi\/energia|\/consulenza/.test((input.pathname || "").toLowerCase());
}

export async function buildGestiioEnergyOffersBlock(): Promise<string> {
  const now = Date.now();
  if (!energiaCache || now - energiaCache.at > GESTIIO_CATALOG_TTL_MS) {
    try {
      const [gestori, offerte] = await withTimeout(
        Promise.all([
          gestiioCatalogEnergiaGestori().catch(() => []),
          gestiioCatalogEnergiaOfferte().catch(() => []),
        ]),
        GESTIIO_FETCH_TIMEOUT_MS,
      );
      if (gestori.length > 0 || offerte.length > 0) {
        energiaCache = { at: now, gestori, offerte };
      }
    } catch {
      /* keep stale cache if any */
    }
  }

  if (!energiaCache || (energiaCache.offerte.length === 0 && energiaCache.gestori.length === 0)) {
    return "";
  }

  const lines: string[] = [
    "## OFFERTE ENERGIA ATTIVE DA GESTIIO (fonte ufficiale agenzia)",
    "Usa SOLO queste offerte e questi gestori per rispondere su luce e gas. Non inventare tariffe o sconti non presenti qui.",
  ];

  if (energiaCache.gestori.length > 0) {
    lines.push(
      `Gestori energia rivenduti in sede: ${energiaCache.gestori.map((g) => g.nome).join(", ")}.`,
    );
  }

  if (energiaCache.offerte.length > 0) {
    lines.push("Offerte energia attive oggi:");
    for (const o of energiaCache.offerte.slice(0, 10)) {
      const desc = o.descrizione ? o.descrizione.slice(0, 70).trim() : "";
      lines.push(
        `- [${o.gestore_nome || "Gestore"}] ${o.nome} (${o.commodity})${desc ? ` · ${desc}` : ""}`,
      );
    }
  }

  return lines.join("\n");
}

export async function buildGestiioTelecomOffersBlock(): Promise<string> {
  const now = Date.now();
  if (!telefoniaCache || now - telefoniaCache.at > GESTIIO_CATALOG_TTL_MS) {
    try {
      const [tipi, offerte] = await withTimeout(
        Promise.all([
          gestiioCatalogTelefoniaTipi().catch(() => []),
          gestiioCatalogTelefoniaOfferte().catch(() => []),
        ]),
        GESTIIO_FETCH_TIMEOUT_MS,
      );
      if (tipi.length > 0 || offerte.length > 0) {
        telefoniaCache = { at: now, tipi, offerte };
      }
    } catch {
      /* keep stale cache if any */
    }
  }

  if (!telefoniaCache || (telefoniaCache.offerte.length === 0 && telefoniaCache.tipi.length === 0)) {
    return "";
  }

  const lines: string[] = [
    "## OFFERTE TELEFONIA ATTIVE DA GESTIIO (listino rivenduto in sede)",
    "Usa queste offerte reali per i gestori telefonia presenti su Gestiio (es. Fastweb e altri attivi).",
  ];

  if (telefoniaCache.tipi.length > 0) {
    lines.push(
      `Tipologie contratto attive: ${telefoniaCache.tipi.map((t) => t.label).slice(0, 20).join(", ")}.`,
    );
  }

  if (telefoniaCache.offerte.length > 0) {
    for (const o of telefoniaCache.offerte.slice(0, 30)) {
      const price =
        o.prezzo_mese !== null && o.prezzo_mese !== undefined
          ? `€${o.prezzo_mese.toFixed(2).replace(".", ",")}/mese`
          : "";
      lines.push(
        `- [${o.gestore_nome || "Gestore"}] ${o.nome} (${o.commodity})${price ? ` · ${price}` : ""}${o.descrizione ? ` · ${o.descrizione}` : ""}`,
      );
    }
  }

  return lines.join("\n");
}
