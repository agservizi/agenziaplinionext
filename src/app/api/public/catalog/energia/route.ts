import { NextResponse } from "next/server";
import {
  gestiioCatalogEnergiaGestori,
  gestiioCatalogEnergiaOfferte,
} from "@/lib/gestiio-client-portal";

export const runtime = "nodejs";
export const revalidate = 300;

export async function GET() {
  try {
    const [gestori, offerte] = await Promise.all([
      gestiioCatalogEnergiaGestori(),
      gestiioCatalogEnergiaOfferte(),
    ]);
    return NextResponse.json({
      success: true,
      gestori,
      offerte,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        gestori: [],
        offerte: [],
        message:
          error instanceof Error
            ? error.message
            : "Catalogo energia temporaneamente non disponibile.",
      },
      { status: 502 },
    );
  }
}
