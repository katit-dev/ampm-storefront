import { getFlashSaleCampaign, productsWithFlashPrices } from "@/utils/flash-sale";
import { getAmpmTone } from "@/data/ampm-catalog";
import type { CatalogProduct, CmsContent } from "@/hooks/data/useCmsContent";
import type { Product, ProductBodyArea, ProductCategory, ProductSkinType } from "@/types/Product";

export interface ProductFilters {
  collection?: string; category?: ProductCategory | "all"; search?: string; concern?: string;
  skinType?: ProductSkinType; bodyArea?: ProductBodyArea; minPrice?: number; maxPrice?: number;
  flashSaleId?: string; flashSaleOnly?: boolean; discountOnly?: boolean; sort?: "featured" | "bestSeller" | "newest" | "priceAsc" | "priceDesc";
}
const lines = (value?: string) => value ? value.split(/\r?\n/).map(line => line.trim().replace(/^(?:[-–—•·●▪*]\s*|\.\s+)+/u, "").trim()).filter(Boolean) : [];
const introduction = (value?: string) => value?.split(/(?:^|\s)\d+[.)]\s*(?:Thành phần|Công dụng|Hướng dẫn sử dụng|Hướng dẫn bảo quản|Bảo quản|Quy cách)\s*:/iu, 1)[0].trim() || "";
const joinedDetails = (...values: (string | null | undefined)[]) => values.map(value => value?.trim()).filter(Boolean).join(", ");
export function catalogProducts(content: Pick<CmsContent, "products" | "productTypes" | "flashSales">, now = Date.now()): Product[] {
  return productsWithFlashPrices(content, now).flatMap((row: CatalogProduct) => {
    const variant = row.variants[0];
    if (!variant) return [];
    const flashActive = variant.flashPrice != null && Date.parse(variant.flashStartsAt || "") <= now && now < Date.parse(variant.flashEndsAt || "");
    const priceSource = flashActive ? variant.flashPrice : variant.sellingPrice;
    const priceAvailable = priceSource != null && String(priceSource).trim() !== "" && Number.isFinite(Number(priceSource)) && Number(priceSource) >= 0;
    const price = priceAvailable ? Number(priceSource) : 0;
    const listPrice = Number(variant.listPrice);
    if (!Number.isFinite(price) || price < 0) return [];
    const category = content.productTypes?.find(type => type.id === row.categoryId);
    return [{
      id: row.id, code: row.code, isDemo: row.isDemo, slug: row.slug, name: row.name, shortName: row.shortName || "",
      category: category?.code || "", categoryLabel: category?.name || "",
      skinTypes: row.suitableSkinTypes?.includes("\n")
        ? lines(row.suitableSkinTypes)
        : row.suitableSkinTypes?.split(/[,;]/).map(value => value.trim().replace(/^[-•]\s*/, "")).filter(Boolean),
      concern: row.concern || row.suitableSkinTypes || "", description: introduction(row.description),
      volume: variant.name || variant.packaging || "", price, priceAvailable,
      compareAtPrice: priceAvailable && listPrice > price ? listPrice : undefined,
      image: row.imageUrl, gallery: row.gallery, cardImageTreatment: row.imageTreatment || "poster", badge: row.displayLabel || undefined, tone: getAmpmTone(row.name),
      ingredients: lines(row.keyIngredients), fullIngredients: row.ingredients || "",
      benefits: lines(row.benefits), usageInstructions: row.usageInstructions || "",
      packaging: row.packagingDescription?.trim() || variant.packaging, precautions: row.precautions, storageInstructions: row.storageInstructions,
      manufacturer: joinedDetails(row.manufacturerName, row.countryOfOrigin) || row.manufacturer,
      distributor: joinedDetails(row.importerDistributorName, row.importerDistributorAddress) || row.distributor,
      isFlashSale: flashActive, isFeatured: row.isFeatured, isBestSeller: row.isBestSeller, publishedAt: row.publishedAt, productLineId: row.productLineId,
    }];
  });
}
export function filterProducts(content: CmsContent, filters: ProductFilters = {}, now = Date.now()): Product[] {
  const term = filters.search?.trim().toLocaleLowerCase("vi") ?? "";
  const collection = content.productLines?.find(line => [line.id, line.slug, line.code].includes(filters.collection || ""));
  const campaign = filters.flashSaleId ? getFlashSaleCampaign(content, filters.flashSaleId, now) : undefined;
  const campaignIds = new Set(campaign?.products?.map(product => product.id));
  const products = catalogProducts(content, now).filter(product => {
    return (!filters.flashSaleId || campaignIds.has(product.id))
      && (!filters.category || filters.category === "all" || product.category === filters.category)
      && (!filters.collection || Boolean(collection && product.productLineId === collection.id))
      && (!term || [product.code || "", product.name, product.shortName, product.concern].some(value => value.toLocaleLowerCase("vi").includes(term)))
      && (!filters.concern || product.concern === filters.concern)
      && (!filters.skinType || Boolean(product.skinTypes?.includes(filters.skinType)))
      && (!filters.bodyArea || product.bodyArea === filters.bodyArea)
      && ((filters.minPrice == null && filters.maxPrice == null) || product.priceAvailable !== false)
      && product.price >= (filters.minPrice ?? 0) && product.price <= (filters.maxPrice ?? Infinity)
      && (!filters.flashSaleOnly || product.isFlashSale === true)
      && (!filters.discountOnly || Boolean(product.compareAtPrice && product.compareAtPrice > product.price));
  });
  if (filters.sort === "bestSeller") products.sort((a, b) => Number(Boolean(b.isBestSeller)) - Number(Boolean(a.isBestSeller)));
  else if (filters.sort === "newest") products.sort((a, b) => (Date.parse(b.publishedAt || "") || 0) - (Date.parse(a.publishedAt || "") || 0));
  else if (filters.sort === "priceAsc") products.sort((a, b) => a.price - b.price);
  else if (filters.sort === "priceDesc") products.sort((a, b) => b.price - a.price);
  else products.sort((a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)));
  return products;
}
