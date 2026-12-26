/**
 * Callers: Next App Router /servizi/web-agency
 * API/schema: site-data + getCmsWebAgencyServices; UI via ServiceCategoryBrutal.
 * User: "tutte le sotto pagine dei /servizi devono essere ridisegnate, sono troppo semplici e ai slop"
 */
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import ServiceCategoryBrutal from "@/components/servizi/ServiceCategoryBrutal";
import { serviceCategories } from "@/lib/site-data";
import { buildMetadata } from "@/lib/seo";
import { getCmsWebAgencyServices } from "@/lib/cms/server";

const cms = getCmsWebAgencyServices();

function cmsHref(title: string, cms: Array<{ slug: string; title: string }>, base: string) {
  const slug = cms.find((s) => s.title === title)?.slug;
  return slug ? `${base}/${slug}` : base;
}

export function generateMetadata() {
  return buildMetadata({
    title: "Siti e gestionali a Castellammare di Stabia",
    description: "Costi chiari prima di iniziare. Niente sorprese.",
    path: "/servizi/web-agency",
  });
}

export default function Page() {
  const category = serviceCategories.find((item) => item.id === "web-agency");
  const items = (category?.items ?? []).map((item) => ({
    title: item.title,
    description: item.description,
    href: cmsHref(item.title, cms, "/servizi/web-agency"),
  }));

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Servizi", href: "/servizi" },
          { name: "Siti e gestionali", href: "/servizi/web-agency" },
        ]}
      />
      <ServiceCategoryBrutal
        eyebrow="Web Agency · Via Plinio 72"
        title="Siti e gestionali"
        description="Costi chiari prima di iniziare. Niente sorprese."
        primaryCta={{ label: "Apri web agency", href: "/web-agency" }}
        items={items}
        verb="Dal brief al sito, senza fumo."
        steps={[
          { title: "Dimmi cosa ti serve", text: "Lo capiamo in pochi minuti allo sportello." },
          { title: "Prepariamo i dati", text: "Controlliamo documenti e riferimenti insieme." },
          { title: "Chiudiamo la pratica", text: "Esci con conferma chiara, senza giri." },
        ]}
      />
    </>
  );
}
