import { NextResponse } from "next/server";
import {
  createStripeCheckoutSession,
  isStripeConfigured,
} from "@/lib/stripe-checkout";
import {
  supportedVisuraServices,
  type SupportedVisuraService,
} from "@/lib/openapi-visure";
import {
  fetchGestiioVisureListino,
  resolveGestiioListinoPrice,
} from "@/lib/gestiio-listini";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Callers: OpenApiVisureWorkspace checkout submit.
 * API: POST → Stripe Checkout URL. Schema: { url, amountCents, priceLabel, message }.
 * Price source: Gestiio listino (same as /api/public/visure-pricing) — not MySQL.
 * Follow-up after review 67aa615b: fix display≠charged mismatch.
 */
export async function POST(request: Request) {
  if (!isStripeConfigured()) {
    return NextResponse.json({ message: "Stripe non configurato." }, { status: 503 });
  }

  const body = await request.json().catch(() => ({}));
  const serviceType = String(body?.serviceType || "").trim() as SupportedVisuraService;
  const customerName = String(body?.customerName || "").trim();
  const email = String(body?.email || "").trim().toLowerCase();

  if (
    !supportedVisuraServices.includes(serviceType) ||
    !customerName ||
    !email.includes("@")
  ) {
    return NextResponse.json(
      {
        message:
          "Compila almeno nome, email e tipologia di visura prima del pagamento.",
      },
      { status: 400 },
    );
  }

  try {
    const rule = await resolveGestiioListinoPrice(
      await fetchGestiioVisureListino(),
      serviceType,
    );
    const amountCents = Math.round(Number(rule.priceEUR) * 100);
    if (!Number.isFinite(amountCents) || amountCents < 50) {
      throw new Error("Importo visura non valido nel listino Gestiio.");
    }

    const origin = new URL(request.url).origin;
    const checkout = await createStripeCheckoutSession({
      amountCents,
      customerEmail: email,
      description: `${rule.label} • ${serviceType}`,
      successUrl: `${origin}/area-clienti/visure/conferma-pagamento?session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${origin}/area-clienti/visure?visura_checkout=cancel`,
      invoiceDescription: `${rule.label} per ${customerName}`,
      metadata: {
        service_type: serviceType,
        price_label: rule.label,
        customer_name: customerName,
        price_source: "gestiio",
      },
    });

    if (!checkout.url) {
      throw new Error("URL checkout Stripe non disponibile.");
    }

    return NextResponse.json({
      url: checkout.url,
      amountCents,
      priceLabel: rule.label,
      message: "Reindirizzamento a Stripe per completare il pagamento della visura.",
    });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error && error.message
            ? error.message
            : "Creazione checkout Stripe non riuscita.",
      },
      { status: 502 },
    );
  }
}
