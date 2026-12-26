/**
 * Callers: legacy /servizi/spid-pec-firma-digitale
 * Redirects to /servizi/digitali (canonical).
 * User: "tutte le sotto pagine dei /servizi devono essere ridisegnate, sono troppo semplici e ai slop"
 */
import { redirect } from "next/navigation";
import { buildMetadata } from "@/lib/seo";

export function generateMetadata() {
  return buildMetadata({
    title: "SPID, PEC e firma digitale",
    description: "SPID, PEC e firma digitale a Castellammare di Stabia.",
    path: "/servizi/digitali",
  });
}

export default function Page() {
  redirect("/servizi/digitali");
}
