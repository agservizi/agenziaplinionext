/**
 * Callers: Next App Router /servizi/telefonia
 * API/schema: site-data + getCmsPhoneServices; UI via ServiceCategoryBrutal.
 * User: "tutte le sotto pagine dei /servizi devono essere ridisegnate, sono troppo semplici e ai slop"
 */
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import ServiceCategoryBrutal from "@/components/servizi/ServiceCategoryBrutal";
import LiveTelefoniaCatalogSection from "@/components/servizi/live/LiveTelefoniaCatalogSection";
import { serviceCategories } from "@/lib/site-data";
import { buildMetadata } from "@/lib/seo";
import { getCmsPhoneServices } from "@/lib/cms/server";

const cms = getCmsPhoneServices();

function cmsHref(title: string, cms: Array<{ slug: string; title: string }>, base: string) {
  const slug = cms.find((s) => s.title === title)?.slug;
  return slug ? `${base}/${slug}` : base;
}

export function generateMetadata() {
  return buildMetadata({
    title: "Telefonia e fibra a Castellammare di Stabia",
    description: "Iliad, Fastweb, Ho. e Digi. Ti aiutiamo a scegliere e attiviamo in sede.",
    path: "/servizi/telefonia",
  });
}

export default function Page() {
  const category = serviceCategories.find((item) => item.id === "telefonia");
  const items = (category?.items ?? []).map((item) => ({
    title: item.title,
    description: item.description,
    href: cmsHref(item.title, cms, "/servizi/telefonia"),
  }));

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Servizi", href: "/servizi" },
          { name: "Telefonia e fibra", href: "/servizi/telefonia" },
        ]}
      />
      <ServiceCategoryBrutal
        eyebrow="Telefonia · Via Plinio 72"
        title="Telefonia e fibra"
        description="Iliad, Fastweb, Ho. e Digi. Ti aiutiamo a scegliere e attiviamo in sede."
        primaryCta={{ label: "Prenota in sede", href: "/prenota" }}
        items={items}
        verb="Scegli l'operatore. Attiviamo insieme."
        steps={[
          { title: "Dimmi cosa ti serve", text: "Lo capiamo in pochi minuti allo sportello." },
          { title: "Prepariamo i dati", text: "Controlliamo documenti e riferimenti insieme." },
          { title: "Chiudiamo la pratica", text: "Esci con conferma chiara, senza giri." },
        ]}
      >
        <LiveTelefoniaCatalogSection />
      </ServiceCategoryBrutal>
    </>
  );
}
