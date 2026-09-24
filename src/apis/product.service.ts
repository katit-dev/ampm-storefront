import { PRODUCTS } from "@/data/products";
import type { Product, ProductCategory } from "@/types/Product";

export interface ProductFilters {
  category?: ProductCategory | "all";
  search?: string;
  concern?: string;
  minPrice?: number;
  maxPrice?: number;
  discountOnly?: boolean;
  sort?: "featured" | "priceAsc" | "priceDesc";
}

const wait = (duration = 120) =>
  new Promise((resolve) => window.setTimeout(resolve, duration));

export async function getProducts(filters: ProductFilters = {}): Promise<Product[]> {
  await wait();
  const term = filters.search?.trim().toLocaleLowerCase("vi") ?? "";

  const products = PRODUCTS.filter((product) => {
    const matchesCategory = !filters.category || filters.category === "all" || product.category === filters.category;
    const matchesSearch = !term || [product.name, product.shortName, product.concern]
      .some((value) => value.toLocaleLowerCase("vi").includes(term));
    const matchesConcern = !filters.concern || product.concern === filters.concern;
    const matchesPrice = product.price >= (filters.minPrice ?? 0) &&
      product.price <= (filters.maxPrice ?? Number.POSITIVE_INFINITY);
    const matchesDiscount = !filters.discountOnly || Boolean(product.compareAtPrice && product.compareAtPrice > product.price);
    return matchesCategory && matchesSearch && matchesConcern && matchesPrice && matchesDiscount;
  });

  if (filters.sort === "priceAsc") products.sort((a, b) => a.price - b.price);
  if (filters.sort === "priceDesc") products.sort((a, b) => b.price - a.price);
  return products;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  await wait(80);
  return PRODUCTS.find((product) => product.slug === slug) ?? null;
}
