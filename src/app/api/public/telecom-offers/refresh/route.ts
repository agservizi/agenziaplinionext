import { NextResponse } from "next/server";
import { refreshOfficialTelecomOffers } from "@/lib/telecom-offers";
import {
  buildGestiioEnergyOffersBlock,
  buildGestiioTelecomOffersBlock,
} from "@/lib/gestiio-offers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [officialTelecom, energyBlock, telecomBlock] = await Promise.all([
      refreshOfficialTelecomOffers(true),
      buildGestiioEnergyOffersBlock().catch(() => ""),
      buildGestiioTelecomOffersBlock().catch(() => ""),
    ]);

    return NextResponse.json({
      ok: true,
      ...officialTelecom,
      gestiio: {
        energiaLoaded: Boolean(energyBlock),
        telefoniaLoaded: Boolean(telecomBlock),
      },
    });
  } catch (error) {
    console.error("[telecom-offers/refresh] error:", error);
    return NextResponse.json(
      { ok: false, message: "Errore durante il controllo periodico delle offerte." },
      { status: 500 },
    );
  }
}
