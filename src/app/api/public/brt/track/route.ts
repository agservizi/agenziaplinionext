import { NextRequest, NextResponse } from "next/server";
import { gestiioBrtTrack } from "@/lib/gestiio-client-portal";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const tracking = (request.nextUrl.searchParams.get("tracking") || "").trim();
  if (!tracking) {
    return NextResponse.json(
      { success: false, message: "Inserisci un codice di tracciamento BRT." },
      { status: 422 },
    );
  }

  try {
    const res = await gestiioBrtTrack(tracking);
    const shipment = res?.data ?? res?.shipment ?? null;
    if (!shipment) {
      return NextResponse.json(
        { success: false, message: "Spedizione BRT non trovata." },
        { status: 404 },
      );
    }
    return NextResponse.json({ success: true, shipment });
  } catch (error) {
    const msg =
      error instanceof Error ? error.message : "Tracking BRT non disponibile.";
    const status = /404|non trovat/i.test(msg) ? 404 : 502;
    return NextResponse.json(
      {
        success: false,
        message:
          status === 404
            ? `Nessuna spedizione trovata per il codice "${tracking}".`
            : msg,
      },
      { status },
    );
  }
}
