import { NextResponse } from "next/server";
import {
  gestiioCatalogTelefoniaOfferte,
  gestiioCatalogTelefoniaTipi,
} from "@/lib/gestiio-client-portal";

export const runtime = "nodejs";
export const revalidate = 300;

export async function GET() {
  try {
    const [tipi, offerte] = await Promise.all([
      gestiioCatalogTelefoniaTipi(),
      gestiioCatalogTelefoniaOfferte(),
    ]);
    return NextResponse.json({
      success: true,
      tipi,
      offerte,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        tipi: [],
        offerte: [],
        message:
          error instanceof Error
            ? error.message
            : "Catalogo telefonia temporaneamente non disponibile.",
      },
      { status: 502 },
    );
  }
}
