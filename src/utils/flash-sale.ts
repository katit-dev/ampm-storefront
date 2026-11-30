import type { CatalogVariant, CmsContent, CmsItem } from "@/hooks/data/useCmsContent";

type FlashSaleSchedule = Pick<CmsItem, "isActive" | "startsAt" | "endsAt">;

export function isFlashSaleActive(sale: FlashSaleSchedule, now = Date.now()): boolean {
  const startsAt = Date.parse(sale.startsAt ?? "");
  const endsAt = Date.parse(sale.endsAt ?? "");

  // An expired campaign may remain visible, but must not trigger the popup.
  return sale.isActive === true
    && Number.isFinite(now)
    && Number.isFinite(startsAt)
    && Number.isFinite(endsAt)
    && startsAt <= now
    && now < endsAt;
}

export function getActiveFlashSales(items: readonly CmsItem[] = [], now = Date.now()): CmsItem[] {
  return items.filter(item => isFlashSaleActive(item, now));
}

export function isFlashSaleVisible(sale: CmsItem, now = Date.now()): boolean {
  const start = Date.parse(sale.startsAt || ""), end = Date.parse(sale.endsAt || "");
  return sale.isActive === true && Number.isFinite(start) && Number.isFinite(end) && start < end
    && (sale.showAfterEnd === true || now < end);
}
export function getFlashSaleLink(sale: CmsItem): string {
  return sale.buttonLinkUrl?.trim() || "/cua-hang?" + new URLSearchParams({ flashSale: sale.id });
}
export function getFlashSaleCampaign(content: Pick<CmsContent, "flashSales">, id: string, now = Date.now()) {
  return content.flashSales?.find(sale => sale.id === id && isFlashSaleVisible(sale, now) && now < Date.parse(sale.endsAt || ""));
}
export function getNextFlashPriceChange(content: Pick<CmsContent, "products" | "flashSales">, now = Date.now()): number | undefined {
  let next = Infinity;
  const consider = (startValue?: string, endValue?: string) => {
    const start = Date.parse(startValue || ""), end = Date.parse(endValue || "");
    if (Number.isFinite(start) && Number.isFinite(end) && start < end && now < end)
      next = Math.min(next, now < start ? start : end);
  };
  for (const product of content.products || [])
    for (const variant of product.variants)
      if (variant.flashPrice != null) consider(variant.flashStartsAt, variant.flashEndsAt);
  for (const sale of content.flashSales || [])
    if (sale.isActive) consider(sale.startsAt, sale.endsAt);
  return Number.isFinite(next) ? next : undefined;
}
export function productsWithFlashPrices(content: Pick<CmsContent, "products" | "flashSales">, now = Date.now()) {
  const offers = new Map<string, CatalogVariant>();
  for (const sale of getActiveFlashSales(content.flashSales, now))
    for (const product of sale.products || [])
      for (const variant of product.variants) {
        const price = Number(variant.flashPrice);
        if (variant.flashPrice != null && Number.isFinite(price) && price >= 0)
          offers.set(variant.id, { ...variant, flashStartsAt: sale.startsAt, flashEndsAt: sale.endsAt });
      }
  if (!offers.size) return content.products || [];
  return (content.products || []).map(product => ({
    ...product, variants: product.variants.map(variant => {
      const offer = offers.get(variant.id);
      return offer ? { ...variant, flashPrice: offer.flashPrice, flashStartsAt: offer.flashStartsAt, flashEndsAt: offer.flashEndsAt } : variant;
    }),
  }));
}
