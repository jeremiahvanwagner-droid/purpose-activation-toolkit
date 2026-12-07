export type Campaign = Partial<Record<"utm_source" | "utm_medium" | "utm_campaign" | "utm_content" | "utm_term", string>>;
declare const campaign: {
  validLabel(value: unknown): boolean;
  read(url: string): Campaign;
  current(win: Window): Campaign;
  isPublicPage(url: string): boolean;
  destinationKind(url: string): "store" | "checkout" | null;
  withCampaign(href: string, sourceHref: string, values: Campaign): string;
  install(win: Window): () => void;
};
export default campaign;
