"use client";

import { useEffect, useState } from "react";

type BannerPayload = {
  active: boolean;
  is_currently_closed: boolean;
  title: string;
  text: string;
};

export default function SiteClosureBanner() {
  const [banner, setBanner] = useState<BannerPayload | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    fetch("/api/public/site-status")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.banner?.active && data?.banner?.text) {
          setBanner(data.banner as BannerPayload);
        }
      })
      .catch(() => {});
  }, []);

  if (!banner || dismissed) return null;

  return (
    <div
      role="status"
      className="fixed top-[57px] right-0 left-0 z-20 border-b border-white/15 bg-[#5E0ED7] px-4 py-2 text-center text-xs font-medium text-white shadow-sm sm:top-[65px] xl:top-[73px]"
    >
      <span>{banner.text}</span>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Chiudi avviso"
        className="ml-3 inline-flex border border-white/30 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider hover:bg-white hover:text-[#5E0ED7]"
      >
        ×
      </button>
    </div>
  );
}
