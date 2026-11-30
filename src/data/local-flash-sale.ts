import type { CmsContent } from "@/hooks/data/useCmsContent";
export const LOCAL_FLASH_DURATION = 5 * 60_000;
const startKey = "ampm:local-flash-sale:start";
type Session = Pick<Storage, "getItem" | "setItem">;
function storage(): Session | undefined {
  try { return typeof window === "undefined" ? undefined : window.sessionStorage; } catch { return undefined; }
}
export function readLocalFlashSaleStart(now = Date.now(), session = storage()): number | null {
  try {
    const value = session?.getItem(startKey);
    const start = value ? Number(value) : NaN;
    // Keep expired sessions: refresh must not restart or lose demo regular prices.
    return Number.isSafeInteger(start) && start > 0 && start <= now ? start : null;
  } catch { return null; }
}
export function saveLocalFlashSaleStart(start: number, session = storage()) {
  try { session?.setItem(startKey, String(start)); } catch { /* Demo remains usable in memory. */ }
}
export function withLocalFlashSale(content: CmsContent, start: number): CmsContent {
  const startsAt = new Date(start).toISOString();
  const endsAt = new Date(start + LOCAL_FLASH_DURATION).toISOString();
  const selected = new Set((content.products || []).slice(0, 8).map(product => product.id));
  const products = (content.products || []).map((product, index) => {
    if (!selected.has(product.id)) return product;
    const regular = 200_000 + index * 25_000;
    return { ...product, isDemo: true, variants: product.variants.map((variant, i) => i === 0
      ? { ...variant, listPrice: regular, sellingPrice: regular, flashPrice: regular * .8, flashStartsAt: startsAt, flashEndsAt: endsAt }
      : variant) };
  });
  return { ...content, isDemo: true, products, flashSales: [{
    id: "ampm-local-flash-sale-" + start, isActive: true, isDemo: true,
    title: "Flash Sale AMPM", subtitle: "Khám phá chăm sóc da từ sáng đến tối.",
    startsAt, endsAt, showCountdown: true, buttonLabel: "Xem ưu đãi",
    products: products.filter(product => selected.has(product.id)),
  }] };
}
