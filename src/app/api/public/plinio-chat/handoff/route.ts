import { NextRequest, NextResponse } from "next/server";
import { gestiioChatHandoff } from "@/lib/gestiio-client-portal";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as {
    customer_name?: string;
    customer_phone?: string;
    customer_email?: string;
    page_path?: string;
    history?: Array<{ role: "user" | "assistant"; content: string }>;
  };

  try {
    const res = await gestiioChatHandoff({
      customer_name: body.customer_name?.trim() || undefined,
      customer_phone: body.customer_phone?.trim() || undefined,
      customer_email: body.customer_email?.trim() || undefined,
      page_path: body.page_path || "/",
      history: Array.isArray(body.history) ? body.history.slice(-20) : [],
    });
    return NextResponse.json(res, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Operatore momentaneamente non raggiungibile.",
      },
      { status: 502 },
    );
  }
}
