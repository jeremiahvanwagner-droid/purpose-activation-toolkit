import type { StorePrice } from "./ghl";
import type { ProductMeta } from "./overlay";

export function selectStorePrice(prices: StorePrice[], meta: ProductMeta): StorePrice | null {
  if (meta.checkoutUsd !== undefined) {
    const selected = meta.priceId
      ? prices.find((price) => price.id === meta.priceId)
      : prices.length === 1 && prices[0].name === meta.checkoutPriceName ? prices[0] : null;
    return selected?.type === "one_time" && selected.amount === meta.checkoutUsd ? selected : null;
  }
  if (meta.priceId) {
    const chosen = prices.find((p) => p.id === meta.priceId);
    if (chosen) return chosen;
  }
  // Default: the full one-time price. A product with a payment plan carries
  // that plan as a second, smaller price; the card must never lead with it.
  const oneTime = prices.filter((p) => p.type === "one_time");
  if (!oneTime.length) return prices[0] ?? null;
  return oneTime.reduce((best, p) => (p.amount > best.amount ? p : best), oneTime[0]);
}
