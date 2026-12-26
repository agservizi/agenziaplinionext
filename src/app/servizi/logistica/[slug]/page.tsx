/**
 * Callers: Next App Router /servizi/logistica/[slug]
 * API/schema: getCmsLogisticsServices → ServiceRow; UI via ServiceDetailBrutal.
 * User: "tutte le sotto pagine dei /servizi devono essere ridisegnate, sono troppo semplici e ai slop"
 */
import { notFound } from "next/navigation";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import ServiceDetailBrutal from "@/components/servizi/ServiceDetailBrutal";
import { buildMetadata } from "@/lib/seo";
import { getCmsLogisticsServices } from "@/lib/cms/server";

const services = getCmsLogisticsServices();

function primaryForSlug(slug: string) {
  if (slug === "fermo-deposito") return { label: "Prenota fermo deposito", href: "/fermo-deposito" };
  if (slug === "deposito-bagagli") return { label: "Prenota deposito bagagli", href: "/deposito-bagagli" };
  if (slug === "invio-pratiche-send") return { label: "Avvia pratica SEND", href: "/send" };
  return { label: "Richiedi supporto", href: "/consulenza?service=logistica" };
}

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const service = services.find((s) => s.slug === slug);
  if (!service) {
    return buildMetadata({
      title: "Servizio logistico",
      description: "Dettaglio servizio logistico AG SERVIZI.",
      path: "/servizi/logistica",
    });
  }
  return buildMetadata({
    title: `${service.title} a Castellammare di Stabia`,
    description: service.shortDescription,
    path: `/servizi/logistica/${service.slug}`,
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
          { name: "Logistica", href: "/servizi/logistica" },
          { name: service.title, href: `/servizi/logistica/${service.slug}` },
        ]}
      />
      <ServiceDetailBrutal
        categoryLabel="Logistica"
        categoryHref="/servizi/logistica"
        relatedBasePath="/servizi/logistica"
        service={service}
        related={related}
        primaryCta={primaryForSlug(service.slug)}
        
        steps={[
        { title: "Dati", text: "Prepariamo etichetta e documenti." },
        { title: "Operazione", text: "Ritiro, deposito o invio: lo gestiamo qui." },
        { title: "Tracking", text: "Hai conferma e riferimenti chiari." },
      ]}
      />
    </>
  );
}
