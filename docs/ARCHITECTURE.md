# Architecture — agenziaplinio.it (as shipped)

> Updated 2026-11-12 (gap audit D1). Callers: eng onboarding. User: chiusura GAP.
> Saleor/shop claims apply only if those directories exist in the tree.

## Overview

| Surface | Stack | Status |
|---------|--------|--------|
| Marketing site | Next.js 16 App Router → Vercel | Live |
| Booking / calendar / pricing MySQL | Express `booking-backend/server.js` (:3001) | Live |
| Legacy APIs | PHP (:8089) via selective rewrites in `next.config.ts` | Shrinking |
| `/area-clienti` | httpOnly `ag_customer_session` + legacy Bearer JWT (`/auth/bridge`) | Dual-read |
| `/area-admin` | Keystatic CMS + `ag_staff_session` | CMS live; not full ops console |
| Shop / Saleor | Historical docs; `storefront/` + `docker/saleor` not in tree | Not shipped |

## Dual backend

1. **Next.js** — UI + App Router API routes.
2. **Express booking-backend** — Google Calendar, MySQL ops, Stripe/PayHip webhooks.
3. **PHP** — remaining rewrites. **Plinio is Next-only** (`/api/public/plinio-assistant`).

Static export (`NEXT_STATIC_EXPORT=true`) disables API/rewrites. Functional prod = Vercel.

## Auth

- Cookies: `ag_customer_session`, `ag_staff_session` (`src/lib/auth/session.ts`).
- Cutover: `/auth/bridge` syncs legacy localStorage → cookies.
- Middleware / `src/proxy.ts` protects portal routes.
- SEND: `requireSendClientIdentity` accepts cookie → Bearer → guest.

## Pricing / payments

MySQL pricing rules; Stripe Checkout via `src/lib/stripe-checkout.ts`. Admin pricing CRUD is not in Keystatic area-admin (gap A7). CAF finalize may still be PHP.

## AI (Plinio)

Groq primary (`PLINIO_AI_PROVIDER=groq`); Ollama NAS fallback + `OLLAMA_API_KEY`. Knowledge: `src/lib/plinio-knowledge.ts`.

## Env

See root `.env.example` (placeholders only).
