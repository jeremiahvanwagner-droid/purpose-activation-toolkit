"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { META_PIXEL_ID } from "@/lib/metaPixel";

export default function MetaPixel() {
  const pathname = usePathname();

  useEffect(() => {
    window.tjbMeta?.pageView();
  }, [pathname]);

  return <Script id="tjb-meta" src="/tjb-meta.js" data-pixel-id={META_PIXEL_ID} strategy="afterInteractive" />;
}
