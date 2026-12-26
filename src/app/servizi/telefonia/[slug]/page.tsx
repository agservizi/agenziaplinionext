/**
 * Callers: Next App Router /servizi/telefonia/[slug]
 * API/schema: getCmsPhoneServices → ServiceRow; UI via ServiceDetailBrutal.
 * User: "tutte le sotto pagine dei /servizi devono essere ridisegnate, sono troppo semplici e ai slop"
 */
import { notFound } from "next/navigation";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import ServiceDetailBrutal from "@/components/servizi/ServiceDetailBrutal";
import { buildMetadata } from "@/lib/seo";
import { getCmsPhoneServices } from "@/lib/cms/server";

const services = getCmsPhoneServices();

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const service = services.find((s) => s.slug === slug);
  if (!service) {
    return buildMetadata({
      title: "Servizio telefonia",
      description: "Dettaglio servizio telefonia AG SERVIZI.",
      path: "/servizi/telefonia",
    });
  }
  return buildMetadata({
    title: `${service.title} a Castellammare di Stabia`,
    description: service.shortDescription,
    path: `/servizi/telefonia/${service.slug}`,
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
          { name: "Telefonia", href: "/servizi/telefonia" },
          { name: service.title, href: `/servizi/telefonia/${service.slug}` },
        ]}
      />
      <ServiceDetailBrutal
        categoryLabel="Telefonia"
        categoryHref="/servizi/telefonia"
        relatedBasePath="/servizi/telefonia"
        service={service}
        related={related}
        primaryCta={{ label: "Prenota in sede", href: "/prenota" }}
        
        steps={[
        { title: "Copertura", text: "Verifichiamo se l'offerta è disponibile dove abiti." },
        { title: "Scelta", text: "Ti spieghiamo le differenze senza spingere." },
        { title: "Attivazione", text: "Pratica e portabilità gestite in sede." },
      ]}
      />
    </>
  );
}
