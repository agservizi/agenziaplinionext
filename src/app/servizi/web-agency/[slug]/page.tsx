/**
 * Callers: Next App Router /servizi/web-agency/[slug]
 * API/schema: getCmsWebAgencyServices → ServiceRow; UI via ServiceDetailBrutal.
 * User: "tutte le sotto pagine dei /servizi devono essere ridisegnate, sono troppo semplici e ai slop"
 */
import { notFound } from "next/navigation";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import ServiceDetailBrutal from "@/components/servizi/ServiceDetailBrutal";
import { buildMetadata } from "@/lib/seo";
import { getCmsWebAgencyServices } from "@/lib/cms/server";

const services = getCmsWebAgencyServices();

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const service = services.find((s) => s.slug === slug);
  if (!service) {
    return buildMetadata({
      title: "Servizio web agency",
      description: "Dettaglio servizio web agency AG SERVIZI.",
      path: "/servizi/web-agency",
    });
  }
  return buildMetadata({
    title: `${service.title} a Castellammare di Stabia`,
    description: service.shortDescription,
    path: `/servizi/web-agency/${service.slug}`,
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
          { name: "Web Agency", href: "/servizi/web-agency" },
          { name: service.title, href: `/servizi/web-agency/${service.slug}` },
        ]}
      />
      <ServiceDetailBrutal
        categoryLabel="Web Agency"
        categoryHref="/servizi/web-agency"
        relatedBasePath="/servizi/web-agency"
        service={service}
        related={related}
        primaryCta={{ label: "Parla con la web agency", href: "/web-agency" }}
        secondaryCta={{ label: "Torna a web agency", href: "/servizi/web-agency" }}
        steps={[
        { title: "Brief", text: "Ci dici cosa ti serve, senza gergo." },
        { title: "Preventivo", text: "Costi e tempi prima di iniziare." },
        { title: "Consegna", text: "Lavoro fatto, chiaro e utilizzabile." },
      ]}
      />
    </>
  );
}
