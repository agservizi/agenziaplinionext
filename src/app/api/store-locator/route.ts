import { NextResponse } from "next/server";

export const revalidate = 60;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";
  const baseUrl = (
    process.env.GESTIIO_CLIENT_PORTAL_BASE_URL ||
    process.env.NEXT_PUBLIC_GESTIIO_URL ||
    "https://gestiio.agenziaplinio.it"
  ).replace(/\/+$/, "");

  try {
    const target = `${baseUrl}/api/public/store-locator${q ? `?q=${encodeURIComponent(q)}` : ""}`;
    const res = await fetch(target, {
      next: { revalidate: 60 },
      headers: { Accept: "application/json" },
    });
    if (!res.ok) {
      return NextResponse.json({ stores: [] }, { status: 200 });
    }
    const data = await res.json();
    return NextResponse.json({ stores: Array.isArray(data?.stores) ? data.stores : [] });
  } catch {
    return NextResponse.json({ stores: [] }, { status: 200 });
  }
}
