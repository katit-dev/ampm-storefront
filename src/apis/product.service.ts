import { PRODUCTS } from "@/data/products";
import type { Product, ProductCategory } from "@/types/Product";

export interface ProductFilters {
  category?: ProductCategory | "all";
  search?: string;
}

const wait = (duration = 120) =>
  new Promise((resolve) => window.setTimeout(resolve, duration));

export async function getProducts(filters: ProductFilters = {}): Promise<Product[]> {
  await wait();
  const term = filters.search?.trim().toLocaleLowerCase("vi") ?? "";

  return PRODUCTS.filter((product) => {
    const matchesCategory = !filters.category || filters.category === "all" || product.category === filters.category;
    const matchesSearch = !term || [product.name, product.shortName, product.concern]
      .some((value) => value.toLocaleLowerCase("vi").includes(term));
    return matchesCategory && matchesSearch;
  });
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  await wait(80);
  return PRODUCTS.find((product) => product.slug === slug) ?? null;
}
