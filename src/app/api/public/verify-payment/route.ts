import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as { code?: unknown };
  const code = String(body.code || "").trim();
  if (!code) {
    return NextResponse.json(
      { success: false, message: "Inserisci il codice della ricevuta." },
      { status: 422 },
    );
  }

  try {
    const res = await fetch("https://www.drop-point.store/api/verifica", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bulletinId: code }),
      cache: "no-store",
    });
    const data = (await res.json().catch(() => ({}))) as {
      result?: string;
      statusCode?: number;
      data?: Record<string, unknown>;
      status?: string;
      amount?: string | number;
      fee?: string | number;
      totalamount?: string | number;
      payee?: { name?: string };
      payer?: { name?: string };
      reason?: string;
      causale?: string;
      operationInstant?: { data?: string; ora?: string };
      transactionInstant?: { data?: string };
    };

    if (
      !res.ok ||
      data.result === "ERROR" ||
      (typeof data.statusCode === "number" && data.statusCode !== 200)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: `Nessun pagamento trovato per il codice "${code.toUpperCase()}".`,
        },
        { status: 404 },
      );
    }

    const p = (data.data ?? data) as typeof data;
    return NextResponse.json({
      success: true,
      payment: {
        code: code.toUpperCase(),
        status: String(p.status || "PROCESSING"),
        amount: p.amount ?? null,
        fee: p.fee ?? null,
        totalAmount: p.totalamount ?? null,
        payeeName: p.payee?.name || null,
        payerName: p.payer?.name || null,
        reason: p.reason || p.causale || null,
        date: [p.operationInstant?.data, p.operationInstant?.ora]
          .filter(Boolean)
          .join(" "),
        scheduledDate: p.transactionInstant?.data || null,
      },
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Servizio verifica ricevute momentaneamente non raggiungibile.",
      },
      { status: 502 },
    );
  }
}
