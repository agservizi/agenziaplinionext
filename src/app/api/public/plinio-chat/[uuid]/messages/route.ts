import { NextRequest, NextResponse } from "next/server";
import {
  gestiioChatMessages,
  gestiioSendChatMessage,
} from "@/lib/gestiio-client-portal";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ uuid: string }> },
) {
  const { uuid } = await context.params;
  const afterId = Number(request.nextUrl.searchParams.get("after_id") || "0");
  try {
    const data = await gestiioChatMessages(
      uuid,
      Number.isFinite(afterId) ? afterId : 0,
    );
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "Errore lettura messaggi.",
      },
      { status: 502 },
    );
  }
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ uuid: string }> },
) {
  const { uuid } = await context.params;
  const body = (await request.json().catch(() => ({}))) as { body?: string };
  const text = String(body.body || "").trim();
  if (!text) {
    return NextResponse.json(
      { success: false, message: "Messaggio vuoto." },
      { status: 422 },
    );
  }

  try {
    const data = await gestiioSendChatMessage(uuid, text);
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "Errore invio messaggio.",
      },
      { status: 502 },
    );
  }
}
