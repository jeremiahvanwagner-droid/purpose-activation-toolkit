"use client";

/**
 * The one action on a product page.
 *
 * Money never changes hands on this app: "Buy" opens the product's HighLevel
 * payment link, "Book" its HighLevel calendar, "Apply" its HighLevel form.
 * Each of those creates the contact, the order, and the tags that drive
 * follow-up — which is the whole reason checkout stays on HighLevel.
 *
 * This is the last moment the app can observe, so it reports the intent to
 * the Meta Pixel here: InitiateCheckout for purchases, Schedule for calls and
 * applications. Purchases themselves are recorded by HighLevel.
 */

import { useEffect, useState, type MouseEvent } from "react";
import { CURRENCY, track } from "@/lib/metaPixel";
import { trackGoogleEcommerce } from "@/lib/ga4Ecommerce";
import { TOOLKIT_GHL_PRODUCT_ID } from "@/lib/links";
import { toolkitDestinationHref, trackToolkitAction } from "@/lib/toolkitMeasurement";

export type CheckoutAction =
  | { kind: "buy"; href: string; label: string }
  | { kind: "book"; href: string; label: string }
  | { kind: "apply"; href: string; label: string }
  | { kind: "pending"; label: string };

export default function CheckoutButton({
  action,
  productId,
  productName,
  category,
  amount,
  note,
  className = "st-btn st-btn-primary",
}: {
  action: CheckoutAction;
  productId: string;
  productName: string;
  category: string;
  amount: number | null;
  note?: string;
  className?: string;
}) {
  const href = action.kind === "pending" ? "" : action.href;
  const toolkitBuy = action.kind === "buy" && productId === TOOLKIT_GHL_PRODUCT_ID;
  const [destination, setDestination] = useState(href);
  useEffect(() => {
    setDestination(toolkitBuy ? toolkitDestinationHref(href) : href);
  }, [href, toolkitBuy]);

  if (action.kind === "pending") {
    return (
      <span className={`${className} st-btn-disabled`} aria-disabled="true">
        {action.label}
        {note ? <span className="st-btn-note">{note}</span> : null}
      </span>
    );
  }

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.defaultPrevented || (event.type === "auxclick" ? event.button !== 1 : event.button !== 0)) return;
    if (toolkitBuy) {
      event.currentTarget.href = toolkitDestinationHref(href);
      trackToolkitAction(event.currentTarget.href);
      return;
    }
    const params = {
      content_name: productName,
      content_ids: [productId],
      content_type: "product",
      value: amount ?? undefined,
      currency: CURRENCY,
    };
    track(action.kind === "buy" ? "InitiateCheckout" : "Schedule", params);
    if (action.kind === "buy") {
      trackGoogleEcommerce("begin_checkout", {
        id: productId, name: productName, category, amount,
      });
    }
  };

  return (
    <a className={className} href={toolkitBuy ? destination : href} target="_blank" rel="noreferrer" onClick={onClick} onAuxClick={toolkitBuy ? onClick : undefined}>
      {action.label}
      {note ? <span className="st-btn-note">{note}</span> : null}
    </a>
  );
}
