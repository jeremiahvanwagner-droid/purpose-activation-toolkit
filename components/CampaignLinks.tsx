"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import campaign from "@/public/tjb-campaign.js";

/** Carry only marketing labels through the public Toolkit path. */
export default function CampaignLinks() {
  const pathname = usePathname();
  useEffect(() => campaign.install(window), [pathname]);
  return null;
}
