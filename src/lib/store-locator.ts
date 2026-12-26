export interface AffiliateStore {
  id: number;
  nome: string;
  indirizzo: string;
  cap: string;
  citta: string;
  provincia: string;
  telefono: string;
  email: string;
  google_maps_url: string;
  photo_url: string | null;
}

export function storeSlug(store: Pick<AffiliateStore, "id" | "nome">): string {
  const clean = store.nome
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${store.id}-${clean || "punto-vendita"}`;
}

export function fullStoreAddress(store: AffiliateStore): string {
  return [
    store.indirizzo,
    [store.cap, store.citta, store.provincia ? `(${store.provincia})` : ""]
      .filter(Boolean)
      .join(" "),
  ]
    .filter(Boolean)
    .join(", ");
}

export async function fetchPublicStores(): Promise<AffiliateStore[]> {
  const baseUrl = (
    process.env.GESTIIO_CLIENT_PORTAL_BASE_URL ||
    process.env.NEXT_PUBLIC_GESTIIO_URL ||
    "https://gestiio.agenziaplinio.it"
  ).replace(/\/+$/, "");

  try {
    const res = await fetch(`${baseUrl}/api/public/store-locator`, {
      next: { revalidate: 60 },
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data?.stores) ? data.stores : [];
  } catch {
    return [];
  }
}

export async function fetchPublicStoreBySlug(slug: string): Promise<AffiliateStore | null> {
  const stores = await fetchPublicStores();
  const idMatch = /^(\d+)/.exec(slug);
  if (idMatch) {
    const id = Number(idMatch[1]);
    const byId = stores.find((s) => s.id === id);
    if (byId) return byId;
  }
  return stores.find((s) => storeSlug(s) === slug) ?? null;
}
