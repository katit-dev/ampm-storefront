export const PATHS = {
  HOME: "/",
  SHOP: "/cua-hang",
  CHECKOUT: "/thanh-toan",
  PRODUCT: "/san-pham/:slug",
  product: (slug: string) => `/san-pham/${slug}`,
} as const;
