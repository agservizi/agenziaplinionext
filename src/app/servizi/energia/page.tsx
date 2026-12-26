/**
 * Callers: Next App Router /servizi/energia
 * API/schema: site-data + getCmsEnergyServices; UI via ServiceCategoryBrutal.
 * User: "tutte le sotto pagine dei /servizi devono essere ridisegnate, sono troppo semplici e ai slop"
 */
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import ServiceCategoryBrutal from "@/components/servizi/ServiceCategoryBrutal";
import LiveTiConvieneSection from "@/components/servizi/live/LiveTiConvieneSection";
import { serviceCategories } from "@/lib/site-data";
import { buildMetadata } from "@/lib/seo";
import { getCmsEnergyServices } from "@/lib/cms/server";

const cms = getCmsEnergyServices();

function cmsHref(title: string, cms: Array<{ slug: string; title: string }>, base: string) {
  const slug = cms.find((s) => s.title === title)?.slug;
  return slug ? `${base}/${slug}` : base;
}

export function generateMetadata() {
  return buildMetadata({
    title: "Luce e gas a Castellammare di Stabia",
    description: "Guardiamo la bolletta e ti diciamo se puoi spendere meno.",
    path: "/servizi/energia",
  });
}

export default function Page() {
  const category = serviceCategories.find((item) => item.id === "energia");
  const items = (category?.items ?? []).map((item) => ({
    title: item.title,
    description: item.description,
    href: cmsHref(item.title, cms, "/servizi/energia"),
  }));

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Servizi", href: "/servizi" },
          { name: "Luce e gas", href: "/servizi/energia" },
        ]}
      />
      <ServiceCategoryBrutal
        eyebrow="Energia · Via Plinio 72"
        title="Luce e gas"
        description="Guardiamo la bolletta e ti diciamo se puoi spendere meno."
        primaryCta={{ label: "Confronta bolletta", href: "/consulenza?service=energia" }}
        items={items}
        verb="Porti la bolletta. Confrontiamo."
        steps={[
          { title: "Dimmi cosa ti serve", text: "Lo capiamo in pochi minuti allo sportello." },
          { title: "Prepariamo i dati", text: "Controlliamo documenti e riferimenti insieme." },
          { title: "Chiudiamo la pratica", text: "Esci con conferma chiara, senza giri." },
        ]}
      >
        <LiveTiConvieneSection />
      </ServiceCategoryBrutal>
    </>
  );
}
