export type ProductCategory = string;
export type ProductSkinType = string;
export type ProductBodyArea = "hands" | "body";

export interface Product {
  id: string;
  code?: string;
  slug: string;
  name: string;
  shortName: string;
  category: ProductCategory;
  categoryLabel: string;
  concern: string;
  skinTypes?: ProductSkinType[];
  bodyArea?: ProductBodyArea;
  description: string;
  volume: string;
  price: number;
  priceAvailable?: boolean;
  isFeatured?: boolean;
  isFlashSale?: boolean;
  isDemo?: boolean;
  isBestSeller?: boolean;
  publishedAt?: string | null;
  productLineId?: string;
  fullIngredients?: string;
  usageInstructions?: string;
  packaging?: string;
  precautions?: string;
  storageInstructions?: string;
  manufacturer?: string;
  distributor?: string;
  compareAtPrice?: number;
  image: string;
  gallery?: { url: string; alt?: string }[];
  cardImageTreatment?: "padded-mask" | "full-mask" | "poster";
  badge?: string;
  tone: string;
  ingredients: string[];
  benefits: string[];
}

export interface CartItem {
  productId: string;
  quantity: number;
}
