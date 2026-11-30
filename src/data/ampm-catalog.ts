import type { CatalogProduct, CmsContent } from "@/hooks/data/useCmsContent";
import banner from "@/assets/collections/AmPm-banner-v1.jpg";
import bannerLab from "@/assets/collections/AmPm-banner-v2.jpg";
import logo from "@/assets/brand/AmPm-logo.jpg";
import { PATHS } from "@/config/paths";
import { ampmProductContent } from "./ampm-product-content";

const images = import.meta.glob<string>("../assets/products/catalog/*", {
  eager: true,
  query: "?url",
  import: "default",
});
export const ampmBanners = { banner, bannerLab };
export const ampmGroups = [
  {
    id: "brightening",
    name: "Đều màu & rạng rỡ",
    ingredient: "Arbutin + VC",
    tone: "#faedf3",
    color: "#ab3d70",
    description: "Serum và mặt nạ Arbutin + VC cho làn da đều màu.",
    slug: "arbutin-vc",
  },
  {
    id: "hydrating",
    name: "Cấp ẩm & chăm sóc da",
    ingredient: "B5 + GHK-Cu",
    tone: "#e9f7fb",
    color: "#006c8b",
    description: "Serum, mặt nạ và kem dưỡng trong nhóm cấp ẩm.",
    slug: "b5-ghk-cu",
  },
  {
    id: "barrier",
    name: "Chăm sóc hàng rào da",
    ingredient: "Ceramide",
    tone: "#f0edfb",
    color: "#5743a4",
    description: "Serum, toner và mặt nạ Ceramide cho từng bước dưỡng ẩm.",
    slug: "ceramide",
  },
  {
    id: "renewing",
    name: "Dưỡng da chuyên sâu",
    ingredient: "EGF",
    tone: "#f4f3f7",
    color: "#4a4660",
    description: "Serum và kem dưỡng EGF giúp dưỡng da mềm mịn.",
    slug: "peptide-egf",
  },
];

const products: CatalogProduct[] = ampmProductContent.map((item, index) => ({
  id: "ampm-" + item.slug,
  code: item.slug,
  slug: item.slug,
  name: item.name,
  shortName: item.originalName,
  categoryId: item.category,
  productLineId: item.line,
  concern: ampmGroups.find(group => group.id === item.groupId)!.name,
  description: item.description,
  suitableSkinTypes: item.suitableSkinTypes,
  keyIngredients: item.keyIngredients.join("\n"),
  ingredients: item.ingredients,
  benefits: item.benefits,
  usageInstructions: item.usageInstructions,
  precautions: item.precautions,
  storageInstructions: item.storageInstructions,
  manufacturer: item.manufacturer,
  distributor: item.distributor,
  imageTreatment: "poster",
  imageUrl: images["../assets/products/catalog/" + item.file],
  isFeatured: index === 0 || index === 3 || index === 6 || index === 8,
  variants: [{
    id: "ampm-" + item.slug,
    sku: "",
    name: item.volume,
    packaging: item.packaging,
    unitVolume: item.unitVolume,
    volumeUnit: item.volumeUnit,
    listPrice: null,
    sellingPrice: null,
  }],
}));

export const ampmContent: CmsContent = {
  products,
  banners: [{
    id: "ampm-home-banner",
    isActive: true,
    imageUrl: banner,
    imageAlt: "AMPM Skincare với serum Arbutin + VC, B5 + GHK-Cu và Ceramide",
  }],
  skinNeedSection: {
    id: "ampm-skin-needs",
    isActive: true,
    title: "Chọn theo nhu cầu làn da",
    linkLabel: "Xem sản phẩm",
  },
  skinNeeds: ampmGroups.map(group => {
    const product = products.find(item => item.productLineId === group.slug);
    return {
      id: "ampm-need-" + group.id,
      isActive: true,
      title: group.name,
      imageUrl: product?.imageUrl,
      imageAlt: product?.name || group.name,
      linkUrl: PATHS.SHOP + "?concern=" + encodeURIComponent(group.name),
    };
  }),
  featuredLines: [{
    id: "ampm-featured-ceramide",
    isActive: true,
    productLineId: "ceramide",
    title: "Dưỡng ẩm cùng Ceramide",
    description: "Khám phá serum, toner và mặt nạ Ceramide trong bộ sưu tập AMPM.",
    products: products.filter(product => product.productLineId === "ceramide"),
  }],
  underBanner: {
    id: "ampm-secondary-banner",
    isActive: true,
    imageUrl: bannerLab,
    imageAlt: "Bộ serum AMPM Skincare trên nền phòng thí nghiệm",
  },
  productTypes: [
    { id: "serum", code: "serum", name: "Tinh chất / Serum" },
    { id: "moisturizer", code: "moisturizer", name: "Kem dưỡng" },
    { id: "mask", code: "mask", name: "Mặt nạ" },
    { id: "toner", code: "toner", name: "Toner" },
  ],
  productLines: ampmGroups.map((item) => ({
    id: item.slug,
    code: item.slug,
    slug: item.slug,
    name: item.ingredient,
  })),
  announcement: {
    id: "ampm-announcement",
    isActive: true,
    message: "AMPM Skincare · Chăm sóc da sáng và tối",
  },
  header: {
    id: "ampm-header",
    isActive: true,
    logoUrl: logo,
    logoAlt: "AMPM Skincare",
    showCart: true,
  },
  menu: [
    { id: "about", isActive: true, label: "Về AMPM", linkUrl: PATHS.HOME },
    { id: "shop", isActive: true, label: "Sản phẩm", linkUrl: PATHS.SHOP },
    ...ampmGroups.map((item) => ({
      id: item.id,
      parentId: "shop",
      isActive: true,
      label: item.ingredient,
      linkUrl: PATHS.SHOP + "?collection=" + item.slug,
    })),
    {
      id: "ingredients",
      isActive: true,
      label: "Theo nhu cầu",
      linkUrl: "/#chon-theo-nhu-cau",
    },
    { id: "news", isActive: true, label: "Góc AMPM", linkUrl: PATHS.NEWS },
  ],
  shopHero: {
    id: "ampm-shop",
    isActive: true,
    subtitle: "AMPM SKINCARE",
    titleLine1: "Lựa chọn cho làn da.",
    titleLine2: "Theo cách của bạn.",
    description:
      "Khám phá 10 sản phẩm AMPM: serum, toner, kem dưỡng và mặt nạ.",
  },
  newsletter: {
    id: "ampm-newsletter",
    isActive: true,
    titleLine1: "Nhận tin từ AMPM",
    description:
      "Đăng ký nhận thông tin sản phẩm mới, gợi ý chăm sóc da và ưu đãi từ AMPM.",
    inputPlaceholder: "Nhập địa chỉ email của bạn",
    buttonLabel: "Đăng ký nhận tin",
  },
};

export function getAmpmTone(name: string) {
  const group = /ceramide/i.test(name)
    ? "barrier"
    : /arbutin|b3|txa/i.test(name)
      ? "brightening"
      : /b5|hyaluronic/i.test(name)
        ? "hydrating"
        : "renewing";
  return ampmGroups.find((item) => item.id === group)!.tone;
}
