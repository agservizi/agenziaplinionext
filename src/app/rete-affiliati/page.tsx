import ReteAffiliatiContent from "@/components/ReteAffiliatiContent";
import LiveAffiliateRatesSection from "@/components/servizi/live/LiveAffiliateRatesSection";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import { buildMetadata } from "@/lib/seo";
import { fetchPublicStores } from "@/lib/store-locator";

export const revalidate = 60;

export function generateMetadata() {
  return buildMetadata({
    title: "Rete Affiliati & Punti Partner | AG SERVIZI",
    description:
      "Trova i punti affiliati e collaborazioni AG Servizi sul territorio o richiedi di aprire un punto partner.",
    path: "/rete-affiliati",
  });
}

export default async function ReteAffiliatiPage() {
  const stores = await fetchPublicStores();

  return (
    <>
      <ReteAffiliatiContent initialStores={stores} />
      <LiveAffiliateRatesSection />
      <BreadcrumbJsonLd items={[{ name: "Rete Affiliati", href: "/rete-affiliati" }]} />
    </>
  );
}
