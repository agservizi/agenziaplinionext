import { NextRequest, NextResponse } from "next/server";
import { gestiioSimulaBolletta } from "@/lib/gestiio-client-portal";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type VerdictRow = {
  code: string;
  label: string;
  risparmio_euro: number | null;
  risparmio_pct: number | null;
};

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + 60_000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 30;
}

/** Matches Gestiio TiConvieneVerdict::forSaving() thresholds. */
function computeVerdict(
  currentAnnual: number | null,
  alternativeAnnual: number | null,
): VerdictRow {
  if (
    currentAnnual === null ||
    !Number.isFinite(currentAnnual) ||
    currentAnnual <= 0 ||
    alternativeAnnual === null ||
    !Number.isFinite(alternativeAnnual)
  ) {
    return {
      code: "dati_insufficienti",
      label: "Dati insufficienti",
      risparmio_euro: null,
      risparmio_pct: null,
    };
  }

  const euro = Math.round((currentAnnual - alternativeAnnual) * 100) / 100;
  const pct = Math.round((euro / currentAnnual) * 1000) / 10;

  if (euro <= 0) {
    return {
      code: "non_conveniente",
      label: "Non conveniente",
      risparmio_euro: euro,
      risparmio_pct: pct,
    };
  }
  if (euro >= 150 && pct >= 15) {
    return {
      code: "molto_conveniente",
      label: "Molto conveniente",
      risparmio_euro: euro,
      risparmio_pct: pct,
    };
  }
  if (euro >= 50 && pct >= 5) {
    return {
      code: "conveniente",
      label: "Conveniente",
      risparmio_euro: euro,
      risparmio_pct: pct,
    };
  }

  return {
    code: "poco_conveniente",
    label: "Poco conveniente",
    risparmio_euro: euro,
    risparmio_pct: pct,
  };
}

function toPositiveNumber(value: unknown): number | undefined {
  if (value === null || value === undefined || value === "") return undefined;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) return undefined;
  return parsed;
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { message: "Troppe richieste. Riprova tra un minuto." },
      { status: 429 },
    );
  }

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const kwhAnno = toPositiveNumber(body.kwh_anno) ?? 0;
  const smcAnno = toPositiveNumber(body.smc_anno) ?? 0;

  if (kwhAnno <= 0 && smcAnno <= 0) {
    return NextResponse.json(
      { message: "Inserisci almeno il consumo luce (kWh/anno) o gas (Smc/anno)." },
      { status: 422 },
    );
  }

  const potenzaRaw = toPositiveNumber(body.potenza_kw);
  const potenzaKw =
    potenzaRaw !== undefined && potenzaRaw >= 0.5 && potenzaRaw <= 30 ? potenzaRaw : 3;
  const spesaAttuale = toPositiveNumber(body.spesa_annua_attuale) ?? null;

  const commodityRaw = String(body.commodity || "").toLowerCase();
  const commodity: "luce" | "gas" | "dual" =
    commodityRaw === "luce" || commodityRaw === "gas" || commodityRaw === "dual"
      ? commodityRaw
      : kwhAnno > 0 && smcAnno > 0
        ? "dual"
        : smcAnno > 0
          ? "gas"
          : "luce";

  try {
    const result = await gestiioSimulaBolletta({
      kwh_anno: kwhAnno > 0 ? kwhAnno : undefined,
      smc_anno: smcAnno > 0 ? smcAnno : undefined,
      potenza_kw: potenzaKw,
      spesa_annua_attuale: spesaAttuale !== null && spesaAttuale > 0 ? spesaAttuale : undefined,
      commodity,
      include_canone_rai: Boolean(body.include_canone_rai),
    });

    const rawRanking = Array.isArray(result?.ranking) ? result.ranking : [];
    const ranking = rawRanking
      .map((row) => {
        const stimaAnno =
          typeof row.stima_anno === "number"
            ? row.stima_anno
            : Number.isFinite(Number(row.stima_anno))
              ? Number(row.stima_anno)
              : null;
        const stimaMese =
          typeof row.stima_mese === "number"
            ? row.stima_mese
            : Number.isFinite(Number(row.stima_mese))
              ? Number(row.stima_mese)
              : null;
        const verdetto = computeVerdict(spesaAttuale, stimaAnno);

        return {
          offerta_id: typeof row.offerta_id === "number" ? row.offerta_id : Number(row.offerta_id || 0),
          gestore_nome: String(row.gestore_nome || "Gestore"),
          nome: String(row.nome || "Offerta"),
          commodity: String(row.commodity || commodity),
          stima_anno: stimaAnno,
          stima_mese: stimaMese,
          risparmio_euro: verdetto.risparmio_euro,
          risparmio_pct: verdetto.risparmio_pct,
          honesty: String(row.honesty || "sconosciuto"),
          composizione: row.composizione ? String(row.composizione) : null,
          verdetto,
        };
      })
      .sort((a, b) => (a.stima_anno ?? Number.MAX_VALUE) - (b.stima_anno ?? Number.MAX_VALUE));

    const best = ranking[0] ?? null;
    const overall = best?.verdetto ?? computeVerdict(spesaAttuale, null);

    return NextResponse.json({
      success: true,
      profile: {
        kwh_anno: kwhAnno,
        smc_anno: smcAnno,
        potenza_kw: potenzaKw,
        spesa_annua_attuale: spesaAttuale,
        commodity,
      },
      verdetto: overall,
      ranking: ranking.slice(0, 5),
    });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "Analisi bolletta momentaneamente non disponibile.",
      },
      { status: 502 },
    );
  }
}
