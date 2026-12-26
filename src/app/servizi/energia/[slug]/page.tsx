/**
 * Callers: Next App Router /servizi/energia/[slug]
 * API/schema: getCmsEnergyServices → ServiceRow; UI via ServiceDetailBrutal.
 * User: "tutte le sotto pagine dei /servizi devono essere ridisegnate, sono troppo semplici e ai slop"
 */
import { notFound } from "next/navigation";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import ServiceDetailBrutal from "@/components/servizi/ServiceDetailBrutal";
import { buildMetadata } from "@/lib/seo";
import { getCmsEnergyServices } from "@/lib/cms/server";

const services = getCmsEnergyServices();

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const service = services.find((s) => s.slug === slug);
  if (!service) {
    return buildMetadata({
      title: "Servizio energia",
      description: "Dettaglio servizio energia AG SERVIZI.",
      path: "/servizi/energia",
    });
  }
  return buildMetadata({
    title: `${service.title} a Castellammare di Stabia`,
    description: service.shortDescription,
    path: `/servizi/energia/${service.slug}`,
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
          { name: "Energia", href: "/servizi/energia" },
          { name: service.title, href: `/servizi/energia/${service.slug}` },
        ]}
      />
      <ServiceDetailBrutal
        categoryLabel="Energia"
        categoryHref="/servizi/energia"
        relatedBasePath="/servizi/energia"
        service={service}
        related={related}
        primaryCta={{ label: "Confronta bolletta", href: "/consulenza?service=energia" }}
        
        steps={[
        { title: "Bolletta", text: "Porti la bolletta: la leggiamo insieme." },
        { title: "Confronto", text: "Ti diciamo se puoi spendere meno." },
        { title: "Cambio", text: "Gestiamo il passaggio fornitore, se conviene." },
      ]}
      />
    </>
  );
}
