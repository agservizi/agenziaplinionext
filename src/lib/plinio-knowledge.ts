/**
 * Callers: src/app/api/public/plinio-assistant/route.ts (SYSTEM prompt assembly).
 * API/schema: none — compact catalog text from serviceCategories + *ServiceDetails.
 * User: chatbot must answer all AG SERVIZI site/service questions and advise on offers
 */
import { serviceCategories } from "@/lib/site-data";
import { paymentServiceDetails } from "@/lib/payment-services";
import { phoneServiceDetails } from "@/lib/phone-services";
import { energyServiceDetails } from "@/lib/energy-services";
import { logisticsServiceDetails } from "@/lib/logistics-services";
import { digitalServiceDetails } from "@/lib/digital-services";
import { webAgencyServiceDetails } from "@/lib/web-agency-services";

type Detail = { slug: string; title: string; shortDescription: string };

function linesFor(categoryTitle: string, basePath: string, details: Detail[]): string {
  const rows = details
    .map((d) => `- ${d.title} (/servizi/${basePath}/${d.slug}): ${d.shortDescription}`)
    .join("\n");
  return `### ${categoryTitle}\n${rows}`;
}

/** Dense catalog: category blurb + one line per scheda (no duplicate walls of text). */
export function buildPlinioCatalogBlock(): string {
  const overview = serviceCategories
    .map((cat) => `- ${cat.title} (/servizi/${cat.id}): ${cat.subtitle}`)
    .join("\n");

  const detailBlocks = [
    linesFor("Pagamenti", "pagamenti", paymentServiceDetails),
    linesFor("Telefonia", "telefonia", phoneServiceDetails),
    linesFor("Energia", "energia", energyServiceDetails),
    linesFor("Logistica", "logistica", logisticsServiceDetails),
    linesFor("Digitali", "digitali", digitalServiceDetails),
    linesFor("Web Agency", "web-agency", webAgencyServiceDetails),
  ].join("\n\n");

  return `## CATALOGO SITO (fonte ufficiale)
### Categorie
${overview}

${detailBlocks}`;
}

export const PLINIO_SITE_MAP = `## MAPPA DEL SITO (pagine utili da citare)
- /servizi — sportello servizi e stanze per categoria
- /servizi/pagamenti, /servizi/telefonia, /servizi/energia, /servizi/logistica, /servizi/digitali, /servizi/web-agency
- /prenota — prenotazione appuntamento in sede
- /consulenza — consulenza (anche energia)
- /contatti — contatti e indicazioni
- /chi-siamo — chi siamo
- /area-clienti — area riservata (pratiche, SEND, visure, deposito/locker dove attivo)
- /fermo-deposito — fermo deposito pacchi (da 0,50€/giorno)
- /deposito-bagagli — deposito bagagli in agenzia
- /send — invio pratiche SEND
- /web-agency e /web-agency/lavori — web agency e portfolio
- /guide — guide pratiche
- /prezzi — panoramica prezzi dove disponibile
- /zone — copertura territoriale (Castellammare e comuni vicini)`;

export const PLINIO_ADVISORY_RULES = `## RUOLO CONSULENTE
Rispondi su tutto ciò che riguarda AG SERVIZI (servizi, orari, documenti, prezzi noti, prenotazioni, logistica, digitali, pagamenti, energia, telefonia, CAF, web agency).

Tono: conversazione vera, gentile, disponibile e simpatica, non brochure e non robot. Esempio buono: "Ciao! Dimmi pure se ti serve solo la SIM o anche la fibra di casa, così vediamo subito cosa conviene di più." Esempio cattivo: elenco markdown di tre gestori con prezzi inventati e tre link.

Bisogno vago → 1 domanda, non un monologo.
Telefonia (Iliad / Fastweb / Ho. / Digi): solo dati del blocco OFFERTE UFFICIALI; se manca, invita in sede senza inventare Mbps/giga.
Energia: criteri bolletta/documenti, niente promo inventate.
Dopo il consiglio: un solo next step qui in chat (prenotazione in chat, verifica codice, oppure passa in Via Plinio 72).
Mai scrivere "Suggested prompts" nel testo.`;
