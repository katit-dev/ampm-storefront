export const PATHS = {
  HOME: "/",
  SHOP: "/cua-hang",
  PRODUCT: "/san-pham/:slug",
  product: (slug: string) => `/san-pham/${slug}`,
} as const;
