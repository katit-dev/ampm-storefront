import { useQuery } from "@tanstack/react-query";
import { getProductBySlug, getProducts, type ProductFilters } from "@/apis/product.service";

export function useProducts(filters: ProductFilters = {}) {
  return useQuery({
    queryKey: ["products", filters],
    queryFn: () => getProducts(filters),
  });
}

export function useProduct(slug?: string) {
  return useQuery({
    queryKey: ["products", slug],
    queryFn: () => getProductBySlug(slug!),
    enabled: Boolean(slug),
  });
}
