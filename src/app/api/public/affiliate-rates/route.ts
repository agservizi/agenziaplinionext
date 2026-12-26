import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const revalidate = 300;

function gestiioOrigin(): string {
  const raw =
    process.env.GESTIIO_CLIENT_PORTAL_BASE_URL ||
    process.env.NEXT_PUBLIC_GESTIIO_BASE_URL ||
    "https://gestiio.agenziaplinio.it";
  try {
    return new URL(raw).origin;
  } catch {
    return "https://gestiio.agenziaplinio.it";
  }
}

export async function GET() {
  try {
    const res = await fetch(`${gestiioOrigin()}/api/public/affiliate-opportunity-rates`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) {
      throw new Error(`Gestiio rates ${res.status}`);
    }
    const data = await res.json();
    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        data: null,
        message:
          error instanceof Error
            ? error.message
            : "Listino affiliati non disponibile.",
      },
      { status: 502 },
    );
  }
}
