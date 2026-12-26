"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import {
  prefersReducedMotion,
  supportsFinePointer,
} from "@/lib/motion/preferences";

type MotionProviderProps = {
  children: ReactNode;
  onScrollRefresh?: () => void;
};

const GSAP_SELECTOR =
  "[data-gsap-reveal], [data-gsap-stack], [data-gsap-horizontal], [data-gsap-pin], [data-gsap-text-split], [data-gsap-chars], [data-gsap-scale], [data-gsap-draw], [data-gsap-parallax], [data-gsap-scrub], [data-gsap-marquee], [data-gsap-scramble], [data-gsap-progress], [data-gsap-hero], [data-gsap-stagger]";

export default function MotionProvider({
  children,
  onScrollRefresh,
}: MotionProviderProps) {
  const pathname = usePathname();
  const flipState = useRef<unknown>(null);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    if (!document.querySelector("[data-flip-share], [data-gsap-flip]")) return;

    let cancelled = false;
    void (async () => {
      const [{ registerGsapPlugins }, { captureViewFlip, playViewFlip }] =
        await Promise.all([
          import("@/lib/motion/gsap"),
          import("@/lib/motion/scroll-orchestrator"),
        ]);
      if (cancelled) return;
      registerGsapPlugins();
      if (flipState.current) {
        playViewFlip(flipState.current as Parameters<typeof playViewFlip>[0]);
      }
      flipState.current = captureViewFlip();
    })();

    return () => {
      cancelled = true;
    };
  }, [pathname]);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    if (!document.querySelector(GSAP_SELECTOR)) return;

    let disposed = false;
    let lenisHandle: { destroy: () => void } | null = null;
    let revertOrchestrator: (() => void) | null = null;
    let refreshTimers: number[] = [];
    let onResize: (() => void) | null = null;
    let killTriggers: (() => void) | null = null;

    void (async () => {
      const [
        { createLenisBridge },
        { registerGsapPlugins, ScrollTrigger },
        { mountScrollOrchestrator, refreshScrollMotion },
      ] = await Promise.all([
        import("@/lib/motion/lenis-bridge"),
        import("@/lib/motion/gsap"),
        import("@/lib/motion/scroll-orchestrator"),
      ]);

      if (disposed) return;

      registerGsapPlugins();
      lenisHandle = supportsFinePointer() ? createLenisBridge() : null;
      revertOrchestrator = mountScrollOrchestrator();

      refreshTimers = [
        window.setTimeout(refreshScrollMotion, 300),
        window.setTimeout(refreshScrollMotion, 1400),
      ];

      onResize = () => refreshScrollMotion();
      window.addEventListener("resize", onResize);
      onScrollRefresh?.();
      refreshScrollMotion();

      killTriggers = () => {
        ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
      };
    })();

    return () => {
      disposed = true;
      refreshTimers.forEach(clearTimeout);
      if (onResize) window.removeEventListener("resize", onResize);
      revertOrchestrator?.();
      lenisHandle?.destroy();
      killTriggers?.();
    };
  }, [pathname, onScrollRefresh]);

  return <>{children}</>;
}
