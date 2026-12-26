/**
 * Callers: Next App Router /servizi/logistica
 * API/schema: site-data + getCmsLogisticsServices; UI via ServiceCategoryBrutal.
 * User: "tutte le sotto pagine dei /servizi devono essere ridisegnate, sono troppo semplici e ai slop"
 */
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import ServiceCategoryBrutal from "@/components/servizi/ServiceCategoryBrutal";
import LiveBrtTrackingSection from "@/components/servizi/live/LiveBrtTrackingSection";
import { serviceCategories } from "@/lib/site-data";
import { buildMetadata } from "@/lib/seo";
import { getCmsLogisticsServices } from "@/lib/cms/server";

const cms = getCmsLogisticsServices();

function logisticsHref(title: string, cms: Array<{ slug: string; title: string }>) {
  if (title === "Deposito bagagli") return "/deposito-bagagli";
  if (title === "Fermo deposito pacchi") return "/fermo-deposito";
  if (title === "Invio pratiche SEND") return "/send";
  const slug = cms.find((s) => s.title === title)?.slug;
  return slug ? `/servizi/logistica/${slug}` : "/servizi/logistica";
}

export function generateMetadata() {
  return buildMetadata({
    title: "Spedizioni e depositi a Castellammare di Stabia",
    description: "Etichetta, ritiro, fermo deposito, bagagli e SEND.",
    path: "/servizi/logistica",
  });
}

export default function Page() {
  const category = serviceCategories.find((item) => item.id === "logistica");
  const items = (category?.items ?? []).map((item) => ({
    title: item.title,
    description: item.description,
    href: logisticsHref(item.title, cms),
  }));

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Servizi", href: "/servizi" },
          { name: "Spedizioni e depositi", href: "/servizi/logistica" },
        ]}
      />
      <ServiceCategoryBrutal
        eyebrow="Logistica · Via Plinio 72"
        title="Spedizioni e depositi"
        description="Etichetta, ritiro, fermo deposito, bagagli e SEND."
        primaryCta={{ label: "Spedisci ora", href: "/servizi/logistica/spedizioni-nazionali" }}
        items={items}
        verb="Tu porti. Noi gestiamo."
        steps={[
          { title: "Dimmi cosa ti serve", text: "Lo capiamo in pochi minuti allo sportello." },
          { title: "Prepariamo i dati", text: "Controlliamo documenti e riferimenti insieme." },
          { title: "Chiudiamo la pratica", text: "Esci con conferma chiara, senza giri." },
        ]}
      >
        <LiveBrtTrackingSection />
      </ServiceCategoryBrutal>
    </>
  );
}
