import { PATHS } from "./paths";

export const NAVIGATION = [
  { label: "Cửa hàng", to: PATHS.SHOP },
  { label: "Nổi bật", to: "/#ban-chay" },
  { label: "Serum", to: `${PATHS.SHOP}?category=serum` },
  { label: "Mask Pack", to: `${PATHS.SHOP}?category=mask` },
] as const;
