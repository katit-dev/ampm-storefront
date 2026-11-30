import type { FooterGroup } from "@/hooks/data/useCmsContent";
import { PATHS } from "@/config/paths";

export const ampmFooterGroups: FooterGroup[] = [
  {
    id: "ampm-explore", title: "Khám phá", links: [
      { id: "all", label: "Tất cả sản phẩm", linkUrl: PATHS.SHOP, openInNewTab: false },
      { id: "serum", label: "Serum", linkUrl: PATHS.SHOP + "?category=serum", openInNewTab: false },
      { id: "moisturizer", label: "Kem dưỡng", linkUrl: PATHS.SHOP + "?category=moisturizer", openInNewTab: false },
      { id: "toner", label: "Toner", linkUrl: PATHS.SHOP + "?category=toner", openInNewTab: false },
      { id: "mask", label: "Mặt nạ", linkUrl: PATHS.SHOP + "?category=mask", openInNewTab: false },
    ],
  },
  {
    id: "ampm-about", title: "Cùng AMPM", links: [
      { id: "about", label: "Về AMPM", linkUrl: PATHS.HOME, openInNewTab: false },
      { id: "needs", label: "Chọn theo nhu cầu", linkUrl: "/#chon-theo-nhu-cau", openInNewTab: false },
      { id: "news", label: "Góc AMPM", linkUrl: PATHS.NEWS, openInNewTab: false },
    ],
  },
];
