import { useEffect, useReducer } from "react";
import { atom, useAtomValue, useSetAtom } from "jotai";
import { readLocalFlashSaleStart, saveLocalFlashSaleStart, withLocalFlashSale } from "@/data/local-flash-sale";
import { getNextFlashPriceChange } from "@/utils/flash-sale";
import { ampmContent } from "@/data/ampm-catalog";
import { useQuery } from "@tanstack/react-query";
import type { NavigationItem } from "@/config/routes.config";
import { previewEnabled, usePreviewSnapshot } from "./cmsPreview";
import type { PageContent } from "@/types/Page";
export type CmsItem = {
  id: string; isDemo?: boolean; isActive: boolean; sortOrder?: number; parentId?: string | null; productLineId?: string | null; products?: CatalogProduct[];
  message?: string | null; partnerLabel?: string | null; partnerLogoUrl?: string | null; partnerLogoAlt?: string | null; partnerLinkUrl?: string | null;
  logoUrl?: string | null; logoAlt?: string | null; logoLinkUrl?: string | null; showCart?: boolean; showHotline?: boolean; hotlineLabel?: string | null; hotlineNumber?: string | null;
  label?: string | null; linkUrl?: string | null; openInNewTab?: boolean;
  imageUrl?: string | null; imageAlt?: string | null; bannerImageUrl?: string | null; bannerImageAlt?: string | null; buttonLabel?: string | null; buttonLinkUrl?: string | null;
  secondaryButtonLabel?: string | null; secondaryButtonLinkUrl?: string | null; secondaryOpenInNewTab?: boolean;
  title?: string | null; subtitle?: string | null; titleLine1?: string | null; titleLine2?: string | null; description?: string | null; linkLabel?: string | null;
  inputPlaceholder?: string | null; successMessage?: string | null; errorMessage?: string | null;
  startsAt?: string; endsAt?: string; showCountdown?: boolean; showAfterEnd?: boolean;
};
export type CatalogType = { id: string; code: string; slug?: string; name: string };
export type CatalogVariant = { id: string; sku: string; name: string; packaging?: string; unitVolume?: number; volumeUnit?: string; listPrice: number | string | null; sellingPrice: number | string | null; flashPrice?: number | string; flashStartsAt?: string; flashEndsAt?: string };
export type CatalogProduct = {
  id: string; code: string; slug: string; name: string; isDemo?: boolean; shortName?: string; categoryId?: string;
  productLineId?: string; description?: string; concern?: string; suitableSkinTypes?: string; keyIngredients?: string;
  ingredients?: string; benefits?: string; usageInstructions?: string; displayLabel?: string;
  precautions?: string; storageInstructions?: string; manufacturer?: string; distributor?: string;
  packagingDescription?: string | null; manufacturerName?: string | null; countryOfOrigin?: string | null;
  importerDistributorName?: string | null; importerDistributorAddress?: string | null;
  isFeatured?: boolean; isBestSeller?: boolean; publishedAt?: string | null; imageTreatment?: "poster"; imageUrl: string; variants: CatalogVariant[];
};
export type FooterGroup = { id: string; title: string; links: { id: string; label: string; linkUrl: string; openInNewTab: boolean }[] };
export type CmsPage = { title: string; slug: string; excerpt?: string | null; content: PageContent; publishedAt?: string | null };
export type CmsContent = {
  isDemo?: boolean;
  products?: CatalogProduct[]; productTypes?: CatalogType[]; productLines?: CatalogType[];
  announcement: CmsItem | null; header: CmsItem | null; menu: CmsItem[];
  banners?: CmsItem[]; flashSales?: CmsItem[]; skinNeedSection?: CmsItem | null; skinNeeds?: CmsItem[]; featuredLines?: CmsItem[];
  underBanner?: CmsItem | null; newsletter: CmsItem | null; footer?: CmsItem | null; footerGroups?: FooterGroup[]; shopHero?: CmsItem | null;
};
type Envelope<T> = { success: boolean; data: T; message?: string };
const base = (import.meta.env.VITE_CMS_API_URL || "").replace(/\/$/, "");
const code = import.meta.env.VITE_CMS_SITE_CODE || "ampm";
export const cmsEnabled = Boolean(base);
const endpoint = `${base}/api/public/v1/sites/${encodeURIComponent(code)}`;
export class CmsResponseError extends Error {
  readonly status: number;
  constructor(status: number) {
    super("Không thể tải nội dung. Vui lòng thử lại.");
    this.status = status;
  }
}
async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${endpoint}/${path}`, options);
  if (!response.ok) throw new CmsResponseError(response.status);
  const result: Envelope<T> = await response.json();
  if (!result.success) throw new Error(result.message || "Yêu cầu chưa thành công.");
  return result.data;
}
export function fetchCmsPage(slug: string, signal?: AbortSignal) {
  return request<CmsPage>("pages/" + encodeURIComponent(slug), { signal });
}
export function useCmsPage(slug: string) {
  return useQuery({
    queryKey: ["cms-page", base, code, slug],
    queryFn: ({ signal }) => fetchCmsPage(slug, signal),
    enabled: cmsEnabled && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length <= 160,
    staleTime: 0,
    retry: (failures, error) => failures < 1 && !(error instanceof CmsResponseError && error.status === 404),
    refetchOnWindowFocus: true,
  });
}

export const localFlashSaleEnabled = import.meta.env.DEV && !cmsEnabled && !previewEnabled && import.meta.env.VITE_LOCAL_FLASH_SALE === "1";
const demoStartAtom = atom(localFlashSaleEnabled ? readLocalFlashSaleStart() : null);
const localContentAtom = atom(get => {
  const start = get(demoStartAtom);
  return import.meta.env.DEV && localFlashSaleEnabled && start !== null ? withLocalFlashSale(ampmContent, start) : ampmContent;
});
export function useRestartLocalFlashSale() {
  const setStart = useSetAtom(demoStartAtom);
  if (!import.meta.env.DEV || !localFlashSaleEnabled) return undefined;
  return () => {
    const start = Date.now();
    saveLocalFlashSaleStart(start);
    setStart(start);
  };
}
function useFlashPriceUpdates(content?: CmsContent) {
  const [, refresh] = useReducer(value => value + 1, 0);
  useEffect(() => {
    if (!content) return;
    let timer: number | undefined;
    const schedule = () => {
      const now = Date.now(), next = getNextFlashPriceChange(content, now);
      if (next !== undefined) timer = window.setTimeout(update, Math.min(next - now, 2_147_483_647));
    };
    const update = () => { window.clearTimeout(timer); refresh(); schedule(); };
    schedule();
    window.addEventListener("focus", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, [content]);
}
export function useCmsContent(page: "home" | "shop") {
  const localContent = useAtomValue(localContentAtom);
  const preview = usePreviewSnapshot();
  const query = useQuery({
    queryKey: ["cms", base, code, page],
    queryFn: ({ signal }) => request<{ content: CmsContent }>(page, { signal }),
    enabled: !previewEnabled && cmsEnabled && typeof window !== "undefined",
    staleTime: 0,
    retry: false,
    refetchInterval: cmsEnabled && !previewEnabled ? 30_000 : false,
    refetchOnWindowFocus: true,
  });

  const local = !previewEnabled && (!cmsEnabled || (query.isError && !query.data));
  useFlashPriceUpdates(previewEnabled ? undefined : local ? localContent : query.data?.content);

  // A preview must wait for its snapshot instead of displaying published or local content.
  if (previewEnabled) {
    return preview
      ? { ...query, data: { content: preview.content }, isPending: false, isLoading: false, isError: false, isLocal: false }
      : { ...query, data: undefined, isPending: true, isLoading: true, isError: false, isLocal: false };
  }

  const isLocal = !cmsEnabled || (query.isError && !query.data);
  if (isLocal) {
    return { ...query, data: { content: localContent }, isPending: false, isLoading: false, isError: false, isLocal: true };
  }
  // React Query retains the last successful CMS response when a background request fails.
  return { ...query, isError: query.isError && !query.data, isLocal: false };
}
export function subscribeNewsletter(email: string, privacyConsent: boolean) {
  if (privacyConsent !== true) return Promise.reject(new Error("Vui lòng đồng ý nhận tin và chính sách bảo mật."));
  if (previewEnabled) return Promise.reject(new Error("Form đăng ký chỉ hoạt động trên website thật."));
  if (!cmsEnabled) return Promise.reject(new Error("Đăng ký nhận tin chưa sẵn sàng."));
  return request<{ message: string }>("newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, privacyConsent }) });
}
export function menuTree(rows: CmsItem[], parentId: string | null = null): NavigationItem[] {
  return rows.filter(row => (row.parentId || null) === parentId).map(row => ({ id: row.id, label: row.label || "", to: row.linkUrl || "#", openInNewTab: row.openInNewTab, children: menuTree(rows, row.id) }));
}

export function recordSiteVisit(id: string) {
  if (!cmsEnabled || previewEnabled || window.self !== window.top) return Promise.resolve();
  return request<{ recorded: boolean }>("visits", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }), keepalive: true });
}
