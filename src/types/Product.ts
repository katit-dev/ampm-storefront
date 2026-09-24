export type ProductCategory = "serum" | "mask";

export interface Product {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  category: ProductCategory;
  categoryLabel: string;
  concern: string;
  description: string;
  volume: string;
  price: number;
  sampleSoldCount?: number;
  sampleBestseller?: boolean;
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
