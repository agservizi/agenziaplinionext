/**
 * Callers: Next App Router /servizi/digitali
 * API/schema: site-data + getCmsDigitalServices; UI via ServiceCategoryBrutal.
 * User: "tutte le sotto pagine dei /servizi devono essere ridisegnate, sono troppo semplici e ai slop"
 */
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import ServiceCategoryBrutal from "@/components/servizi/ServiceCategoryBrutal";
import { serviceCategories } from "@/lib/site-data";
import { buildMetadata } from "@/lib/seo";
import { getCmsDigitalServices } from "@/lib/cms/server";

const cms = getCmsDigitalServices();

function cmsHref(title: string, cms: Array<{ slug: string; title: string }>, base: string) {
  const slug = cms.find((s) => s.title === title)?.slug;
  return slug ? `${base}/${slug}` : base;
}

export function generateMetadata() {
  return buildMetadata({
    title: "SPID, PEC, firma a Castellammare di Stabia",
    description: "Un documento. Esci con tutto attivo.",
    path: "/servizi/digitali",
  });
}

export default function Page() {
  const category = serviceCategories.find((item) => item.id === "digitali");
  const items = (category?.items ?? []).map((item) => ({
    title: item.title,
    description: item.description,
    href: cmsHref(item.title, cms, "/servizi/digitali"),
  }));

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Servizi", href: "/servizi" },
          { name: "SPID, PEC, firma", href: "/servizi/digitali" },
        ]}
      />
      <ServiceCategoryBrutal
        eyebrow="Digitali · Via Plinio 72"
        title="SPID, PEC, firma"
        description="Un documento. Esci con tutto attivo."
        primaryCta={{ label: "Prenota in sede", href: "/prenota" }}
        items={items}
        verb="Identità digitale, senza stress."
        steps={[
          { title: "Dimmi cosa ti serve", text: "Lo capiamo in pochi minuti allo sportello." },
          { title: "Prepariamo i dati", text: "Controlliamo documenti e riferimenti insieme." },
          { title: "Chiudiamo la pratica", text: "Esci con conferma chiara, senza giri." },
        ]}
      />
    </>
  );
}
