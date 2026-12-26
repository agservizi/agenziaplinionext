import { notFound } from "next/navigation";
import { Link } from "next-view-transitions";
import Container from "@/components/Container";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import { buildMetadata } from "@/lib/seo";
import {
  fetchPublicStoreBySlug,
  fullStoreAddress,
  storeSlug,
} from "@/lib/store-locator";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const store = await fetchPublicStoreBySlug(slug);
  if (!store) {
    return buildMetadata({
      title: "Punto vendita non trovato | AG SERVIZI",
      description: "Scheda punto affiliato AG Servizi.",
      path: `/rete-affiliati/${slug}`,
    });
  }

  const addr = fullStoreAddress(store);
  return buildMetadata({
    title: `${store.nome}${store.citta ? ` · ${store.citta}` : ""} | Rete Affiliati AG SERVIZI`,
    description: `Punto autorizzato AG Servizi: ${store.nome}${addr ? ` — ${addr}` : ""}.`,
    path: `/rete-affiliati/${storeSlug(store)}`,
  });
}

export default async function StoreDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const store = await fetchPublicStoreBySlug(slug);
  if (!store) {
    notFound();
  }

  const addr = fullStoreAddress(store);
  const mapQuery = encodeURIComponent(addr || store.nome);
  const mapsExternalUrl =
    store.google_maps_url || `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;
  const mapsEmbedUrl = `https://maps.google.com/maps?q=${mapQuery}&t=&z=16&ie=UTF8&iwloc=&output=embed`;

  const cleanDigits = store.telefono.replace(/\D+/g, "");
  const waNumber = cleanDigits.startsWith("3") && cleanDigits.length === 10 ? `39${cleanDigits}` : cleanDigits;
  const waHref = waNumber
    ? `https://wa.me/${waNumber}?text=${encodeURIComponent(
        `Ciao ${store.nome}, vorrei informazioni sui servizi disponibili presso il vostro punto.`
      )}`
    : "";

  return (
    <>
      <main className="bg-[var(--paper)] text-[var(--ink)]">
        {/* Top bar / Header */}
        <section className="border-b border-[var(--ink)]/10 pt-28 pb-12 md:pt-36 md:pb-16">
          <Container>
            <div className="mb-6 flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ink)]/55">
              <Link href="/" className="hover:text-[#5E0ED7]">
                Home
              </Link>
              <span>/</span>
              <Link href="/rete-affiliati" className="hover:text-[#5E0ED7]">
                Rete Affiliati
              </Link>
              <span>/</span>
              <span className="text-[var(--ink)]">{store.nome}</span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="border border-[#5E0ED7]/30 bg-[#5E0ED7]/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-[#5E0ED7]">
                Punto Autorizzato AG Servizi
              </span>
              {store.provincia && (
                <span className="border border-[var(--ink)]/15 bg-white px-3 py-1 text-xs font-bold uppercase tracking-[0.12em]">
                  Provincia {store.provincia}
                </span>
              )}
            </div>

            <h1 className="display-type mt-4 text-[clamp(2rem,5vw,3.8rem)] leading-[0.98]">
              {store.nome}
            </h1>
            <p className="mt-3 text-base text-[var(--ink)]/70 md:text-lg">
              {addr || "Indirizzo in aggiornamento"}
            </p>
          </Container>
        </section>

        {/* Dettagli + Mappa Interattiva */}
        <section className="py-12 md:py-16">
          <Container>
            <div className="grid gap-8 lg:grid-cols-12">
              {/* Colonna sinistra: dati store */}
              <div className="space-y-6 lg:col-span-5">
                {store.photo_url && (
                  <div className="overflow-hidden border border-[var(--ink)]/12 bg-white">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={store.photo_url}
                      alt={store.nome}
                      className="h-60 w-full object-cover"
                    />
                  </div>
                )}

                <div className="border border-[var(--ink)]/12 bg-white p-6">
                  <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-[#5E0ED7]">
                    Dati del Punto Vendita
                  </h2>
                  <dl className="mt-4 space-y-4 text-sm">
                    <div>
                      <dt className="text-xs font-semibold uppercase text-[var(--ink)]/50">
                        Denominazione
                      </dt>
                      <dd className="mt-0.5 font-bold">{store.nome}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold uppercase text-[var(--ink)]/50">
                        Indirizzo
                      </dt>
                      <dd className="mt-0.5">{store.indirizzo || "—"}</dd>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <dt className="text-xs font-semibold uppercase text-[var(--ink)]/50">
                          Città
                        </dt>
                        <dd className="mt-0.5">{store.citta || "—"}</dd>
                      </div>
                      <div>
                        <dt className="text-xs font-semibold uppercase text-[var(--ink)]/50">
                          CAP / Provincia
                        </dt>
                        <dd className="mt-0.5">
                          {[store.cap, store.provincia].filter(Boolean).join(" · ") || "—"}
                        </dd>
                      </div>
                    </div>
                    {store.telefono && (
                      <div>
                        <dt className="text-xs font-semibold uppercase text-[var(--ink)]/50">
                          Telefono
                        </dt>
                        <dd className="mt-0.5 font-semibold">
                          <a href={`tel:${store.telefono}`} className="hover:text-[#5E0ED7]">
                            {store.telefono}
                          </a>
                        </dd>
                      </div>
                    )}
                    {store.email && (
                      <div>
                        <dt className="text-xs font-semibold uppercase text-[var(--ink)]/50">
                          Email
                        </dt>
                        <dd className="mt-0.5 font-semibold">
                          <a href={`mailto:${store.email}`} className="hover:text-[#5E0ED7]">
                            {store.email}
                          </a>
                        </dd>
                      </div>
                    )}
                  </dl>

                  <div className="mt-6 flex flex-col gap-2.5 border-t border-[var(--ink)]/10 pt-5">
                    <a
                      href={mapsExternalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center bg-[var(--ink)] px-5 py-3 text-xs font-bold uppercase tracking-[0.14em] text-white transition hover:bg-[#5E0ED7]"
                    >
                      Apri su Google Maps
                    </a>
                    {store.telefono && (
                      <a
                        href={`tel:${store.telefono}`}
                        className="inline-flex items-center justify-center border border-[var(--ink)]/20 px-5 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink)] transition hover:border-[#5E0ED7] hover:text-[#5E0ED7]"
                      >
                        Chiama il Punto Vendita
                      </a>
                    )}
                    {waHref && (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center bg-[#25D366] px-5 py-3 text-xs font-bold uppercase tracking-[0.14em] text-white transition hover:opacity-90"
                      >
                        Scrivi su WhatsApp
                      </a>
                    )}
                  </div>
                </div>

                <div className="border border-[var(--ink)]/12 bg-white p-6">
                  <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-[#5E0ED7]">
                    Servizi disponibili
                  </h2>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {[
                      "Energia & Gas",
                      "Telefonia Fibra & Mobile",
                      "Attivazione / Rinnovo SPID",
                      "Pratiche SEND",
                      "CAF & Visure",
                    ].map((srv) => (
                      <span
                        key={srv}
                        className="border border-[var(--ink)]/15 bg-[var(--paper)] px-3 py-1 text-xs font-semibold"
                      >
                        {srv}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Colonna destra: Mappa interattiva */}
              <div className="lg:col-span-7">
                <div className="flex h-full flex-col border border-[var(--ink)]/12 bg-white">
                  <div className="flex items-center justify-between border-b border-[var(--ink)]/10 px-5 py-4">
                    <div>
                      <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#5E0ED7]">
                        Posizione interattiva
                      </div>
                      <div className="text-sm font-semibold">{addr || store.nome}</div>
                    </div>
                    <a
                      href={mapsExternalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-bold uppercase tracking-[0.12em] text-[#5E0ED7] hover:underline"
                    >
                      Schermo intero →
                    </a>
                  </div>
                  <div className="relative min-h-[460px] flex-1 bg-[var(--paper)]">
                    <iframe
                      title={`Mappa ${store.nome}`}
                      src={mapsEmbedUrl}
                      className="h-full min-h-[460px] w-full border-0"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      allowFullScreen
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-10">
              <Link
                href="/rete-affiliati"
                className="inline-flex items-center gap-2 border border-[var(--ink)]/20 bg-white px-5 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink)] transition hover:border-[#5E0ED7] hover:text-[#5E0ED7]"
              >
                ← Torna a tutta la Rete Affiliati
              </Link>
            </div>
          </Container>
        </section>
      </main>
      <BreadcrumbJsonLd
        items={[
          { name: "Rete Affiliati", href: "/rete-affiliati" },
          { name: store.nome, href: `/rete-affiliati/${storeSlug(store)}` },
        ]}
      />
    </>
  );
}
