/**
 * Callers: Next App Router /servizi/pagamenti/[slug]
 * API/schema: getCmsPaymentServices → ServiceRow; UI via ServiceDetailBrutal.
 * User: "tutte le sotto pagine dei /servizi devono essere ridisegnate, sono troppo semplici e ai slop"
 */
import { notFound } from "next/navigation";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import ServiceDetailBrutal from "@/components/servizi/ServiceDetailBrutal";
import { buildMetadata } from "@/lib/seo";
import { getCmsPaymentServices } from "@/lib/cms/server";

const services = getCmsPaymentServices();

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const service = services.find((s) => s.slug === slug);
  if (!service) {
    return buildMetadata({
      title: "Servizio di pagamento",
      description: "Dettaglio servizio di pagamento AG SERVIZI.",
      path: "/servizi/pagamenti",
    });
  }
  return buildMetadata({
    title: `${service.title} a Castellammare di Stabia`,
    description: service.shortDescription,
    path: `/servizi/pagamenti/${service.slug}`,
  });
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const service = services.find((s) => s.slug === slug);
  if (!service) notFound();

  const related = services
    .filter((s) => s.slug !== service.slug)
    .slice(0, 4)
    .map((s) => ({ slug: s.slug, title: s.title }));

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Servizi", href: "/servizi" },
          { name: "Pagamenti", href: "/servizi/pagamenti" },
          { name: service.title, href: `/servizi/pagamenti/${service.slug}` },
        ]}
      />
      <ServiceDetailBrutal
        categoryLabel="Pagamenti"
        categoryHref="/servizi/pagamenti"
        relatedBasePath="/servizi/pagamenti"
        service={service}
        related={related}
        primaryCta={{ label: "Apri Area Clienti", href: "/area-clienti" }}
        
        steps={[
        { title: "Verifica dati", text: "Controllo di codici, importi e riferimenti." },
        { title: "Pagamento", text: "Procedura assistita in sede." },
        { title: "Ricevuta", text: "Consegna immediata da conservare." },
      ]}
      />
    </>
  );
}
