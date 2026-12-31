import { NextResponse } from "next/server";
import { gestiioSiteStatus } from "@/lib/gestiio-client-portal";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FALLBACK_STATUS = {
  success: true,
  is_open: true,
  active_closure: null,
  upcoming_closure: null,
  banner: null,
  blocked_dates: [],
  area_clienti_config: {
    notice: "",
    operator_chat_enabled: true,
    modules: {
      simula_bolletta: true,
      caf_patronato: true,
      visure: true,
      send: true,
      deposito_bagagli: true,
      fermo_deposito: true,
      prenotazioni: true,
    },
  },
};

export async function GET() {
  try {
    const data = await gestiioSiteStatus();
    return NextResponse.json(data, {
      headers: { "Cache-Control": "public, max-age=30, stale-while-revalidate=60" },
    });
  } catch {
    return NextResponse.json(FALLBACK_STATUS, {
      headers: { "Cache-Control": "no-store" },
    });
  }
}
