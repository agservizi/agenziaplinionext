/**
 * Callers: Next App Router /servizi/digitali/[slug]
 * API/schema: getCmsDigitalServices → ServiceRow; UI via ServiceDetailBrutal.
 * User: "tutte le sotto pagine dei /servizi devono essere ridisegnate, sono troppo semplici e ai slop"
 */
import { notFound } from "next/navigation";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import ServiceDetailBrutal from "@/components/servizi/ServiceDetailBrutal";
import { buildMetadata } from "@/lib/seo";
import { getCmsDigitalServices } from "@/lib/cms/server";

const services = getCmsDigitalServices();

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const service = services.find((s) => s.slug === slug);
  if (!service) {
    return buildMetadata({
      title: "Servizio digitale",
      description: "Dettaglio servizio digitale AG SERVIZI.",
      path: "/servizi/digitali",
    });
  }
  return buildMetadata({
    title: `${service.title} a Castellammare di Stabia`,
    description: service.shortDescription,
    path: `/servizi/digitali/${service.slug}`,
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

  const primary =
    service.slug === "spid"
      ? { label: "Attiva SPID", href: "/prenota" }
      : { label: "Prenota in sede", href: "/prenota" };

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Servizi", href: "/servizi" },
          { name: "Digitali", href: "/servizi/digitali" },
          { name: service.title, href: `/servizi/digitali/${service.slug}` },
        ]}
      />
      <ServiceDetailBrutal
        categoryLabel="Servizi digitali"
        categoryHref="/servizi/digitali"
        relatedBasePath="/servizi/digitali"
        service={service}
        related={related}
        primaryCta={primary}
        
        steps={[
        { title: "Documento", text: "Vieni con un documento valido." },
        { title: "Attivazione", text: "Procedura in sede, passo dopo passo." },
        { title: "Uscita", text: "Esci con lo strumento attivo e chiaro." },
      ]}
      />
    </>
  );
}
