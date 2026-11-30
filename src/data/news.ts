import { NEWS_CATEGORIES } from "@/config/routes.config";
import { ampmBanners } from "@/data/ampm-catalog";
export type NewsCategory = (typeof NEWS_CATEGORIES)[number]["value"];
export interface NewsArticle {
  slug: string;
  category: NewsCategory;
  title: string;
  description: string;
  intro: string;
  image: string;
  imageAlt: string;
  imageStyle: "banner" | "product";
  published: string;
  sections: {
    id: string;
    title: string;
    paragraphs: string[];
    bullets?: string[];
  }[];
  faqs: { question: string; answer: string }[];
  productIds: string[];
  productCodes?: string[];
  sources: { title: string; url: string }[];
  note?: string;
}
export const NEWS_ARTICLES: NewsArticle[] = [
  {
    slug: "kham-pha-cac-nhom-san-pham-ampm",
    category: "hoat-dong-noi-bat",
    title: "Khám phá các nhóm sản phẩm AMPM Skincare",
    description:
      "Nhận diện nhóm Ceramide, B5 + GHK-Cu và Arbutin + VC trong danh mục AMPM.",
    intro:
      "Màu tím của Ceramide, xanh của B5 + GHK-Cu và hồng của Arbutin + VC tạo nên những dấu hiệu nhận diện trong danh mục AMPM Skincare.",
    image: ampmBanners.banner,
    imageAlt: "Banner các nhóm serum AMPM Skincare",
    imageStyle: "banner",
    published: "2026-11-16",
    sections: [
      {
        id: "nhan-dien-san-pham",
        title: "Bắt đầu từ tên sản phẩm",
        paragraphs: [
          "Tên bao bì cho biết nhóm sản phẩm và hoạt chất được nhắc đến. Trong danh mục có 10 sản phẩm gồm serum, toner, kem dưỡng và mặt nạ.",
        ],
      },
      {
        id: "kham-pha-danh-muc",
        title: "Khám phá theo từng nhóm",
        paragraphs: [
          "Dùng bộ lọc cửa hàng để xem nhóm Ceramide, B5 + GHK-Cu, Arbutin + VC hoặc EGF. Mở từng sản phẩm để xem ảnh bao bì và thông tin hiện có.",
        ],
      },
    ],
    faqs: [
      {
        question: "Xem tất cả sản phẩm AMPM ở đâu?",
        answer:
          "Chọn Sản phẩm trên menu để mở danh mục đầy đủ, tìm theo tên và lọc theo loại sản phẩm.",
      },
    ],
    productIds: [
      "ampm-ceramide-serum",
      "ampm-b5-ghk-cu-serum",
      "ampm-arbutin-vc-serum",
    ],
    productCodes: ["AMS001", "AMS002", "AMS003"],
    sources: [{ title: "Danh mục AMPM Skincare", url: "/cua-hang" }],
  },
];
export function getNewsCategory(value: string) {
  return NEWS_CATEGORIES.find((category) => category.value === value);
}
export function getArticleReadMinutes(article: NewsArticle) {
  const words = [
    article.intro,
    ...article.sections.flatMap((section) => section.paragraphs),
  ]
    .join(" ")
    .split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}
export const formatNewsDate = (date: string) =>
  new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }).format(
    new Date(date + "T00:00:00+07:00"),
  );
