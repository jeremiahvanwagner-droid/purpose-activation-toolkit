"use client";

/**
 * The "$247 Toolkit" button.
 *
 * Public marketing links distinguish a store visit from a checkout handoff.
 * The private paywall keeps its approved direct payment link and is excluded
 * from this public measurement. Toolkit purchases and buyer reporting remain
 * exclusively in HighLevel; this component never sends a Purchase event.
 */

import { useEffect, useState, type MouseEvent } from "react";
import { CHECKOUT_URL } from "@/lib/links";
import { toolkitDestinationHref, trackToolkitAction } from "@/lib/toolkitMeasurement";

export default function CheckoutLink({
  className,
  children,
  href = CHECKOUT_URL,
}: {
  className?: string;
  children: React.ReactNode;
  href?: string;
}) {
  const [destination, setDestination] = useState(href);
  useEffect(() => { setDestination(toolkitDestinationHref(href)); }, [href]);
  const onActivate = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.defaultPrevented || (event.type === "auxclick" ? event.button !== 1 : event.button !== 0)) return;
    // Rebuild from the approved prop, so an earlier auto-decorated campaign
    // cannot masquerade as an intentional destination campaign after expiry.
    event.currentTarget.href = toolkitDestinationHref(href);
    trackToolkitAction(event.currentTarget.href);
  };
  return (
    <a
      className={className}
      href={destination}
      target="_blank"
      rel="noreferrer"
      onClick={onActivate}
      onAuxClick={onActivate}
    >
      {children}
    </a>
  );
}
