/**
 * Callers: Next App Router /servizi/pagamenti
 * API/schema: site-data + getCmsPaymentServices; UI via ServiceCategoryBrutal.
 * User: "tutte le sotto pagine dei /servizi devono essere ridisegnate, sono troppo semplici e ai slop"
 */
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import ServiceCategoryBrutal from "@/components/servizi/ServiceCategoryBrutal";
import LivePaymentVerifySection from "@/components/servizi/live/LivePaymentVerifySection";
import { serviceCategories } from "@/lib/site-data";
import { buildMetadata } from "@/lib/seo";
import { getCmsPaymentServices } from "@/lib/cms/server";

const cms = getCmsPaymentServices();

function paymentHref(title: string, cms: Array<{ slug: string; title: string }>) {
  const map: Record<string, string> = {
    "Bollettini (123 – 451 – 674 – 896)": "bollettini-postali",
    "Bonifici bancari": "bonifici",
    F24: "f24",
    PagoPA: "pagopa",
    "Tassa di possesso": "bollo-auto",
    "Versamento passaporto": "versamento-passaporto",
  };
  const slug = map[title] || cms.find((s) => s.title === title)?.slug || "";
  return slug ? `/servizi/pagamenti/${slug}` : "/servizi/pagamenti";
}

export function generateMetadata() {
  return buildMetadata({
    title: "Pagamenti e bollettini a Castellammare di Stabia",
    description: "Bollettini, F24, PagoPA, bollo e bonifici. Porti il foglio, pensiamo a tutto.",
    path: "/servizi/pagamenti",
  });
}

export default function Page() {
  const category = serviceCategories.find((item) => item.id === "pagamenti");
  const items = (category?.items ?? []).map((item) => ({
    title: item.title,
    description: item.description,
    href: paymentHref(item.title, cms),
  }));

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Servizi", href: "/servizi" },
          { name: "Pagamenti e bollettini", href: "/servizi/pagamenti" },
        ]}
      />
      <ServiceCategoryBrutal
        eyebrow="Pagamenti · Via Plinio 72"
        title="Pagamenti e bollettini"
        description="Bollettini, F24, PagoPA, bollo e bonifici. Porti il foglio, pensiamo a tutto."
        primaryCta={{ label: "Apri Area Clienti", href: "/area-clienti" }}
        items={items}
        verb="Porti il foglio. Lo paghiamo."
        steps={[
          { title: "Dimmi cosa ti serve", text: "Lo capiamo in pochi minuti allo sportello." },
          { title: "Prepariamo i dati", text: "Controlliamo documenti e riferimenti insieme." },
          { title: "Chiudiamo la pratica", text: "Esci con conferma chiara, senza giri." },
        ]}
      >
        <LivePaymentVerifySection />
      </ServiceCategoryBrutal>
    </>
  );
}
