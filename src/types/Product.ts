export type ProductCategory = string;
export type ProductSkinType = string;
export type ProductBodyArea = "hands" | "body";

export interface Product {
  id: string;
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
  isFeatured?: boolean;
  isFlashSale?: boolean;
  isBestSeller?: boolean;
  publishedAt?: string | null;
  productLineId?: string;
  fullIngredients?: string;
  usageInstructions?: string;
  compareAtPrice?: number;
  image: string;
  cardImageTreatment?: "padded-mask" | "full-mask";
  badge?: string;
  tone: string;
  ingredients: string[];
  benefits: string[];
}

export interface CartItem {
  productId: string;
  quantity: number;
}
