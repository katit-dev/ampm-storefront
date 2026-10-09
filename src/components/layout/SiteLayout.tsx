import { useEffect, useState } from "react";
import { useAtomValue, useSetAtom } from "jotai";
import { FiHeart, FiInstagram, FiMenu, FiSearch, FiShoppingBag, FiUser, FiX } from "react-icons/fi";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import BrandLogo from "@/components/BrandLogo";
import PicareSignature from "@/components/PicareSignature";
import CartDrawer from "@/components/CartDrawer";
import FloatingSupport from "@/components/FloatingSupport";
import { NAVIGATION } from "@/config/routes.config";
import { PATHS } from "@/config/paths";
import { cartCountAtom, cartDrawerOpenAtom } from "@/stores/cartStore";

export default function SiteLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const cartCount = useAtomValue(cartCountAtom);
  const cartOpen = useAtomValue(cartDrawerOpenAtom);
  const setCartOpen = useSetAtom(cartDrawerOpenAtom);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">Đi tới nội dung chính</a>
      <div className="announcement"><span className="announcement__primary">PaxMoly Vietnam · Chăm sóc da Hàn Quốc</span><PicareSignature /></div>
      <header className="site-header">
        <div className="site-header__inner container-wide">
          <button className="header-action header-action--menu" type="button" onClick={() => setMenuOpen(true)} aria-label="Mở menu"><FiMenu /></button>
          <NavLink to={PATHS.HOME} className="header-logo" aria-label="PaxMoly - Trang chủ"><BrandLogo /></NavLink>
          <nav className="desktop-nav" aria-label="Điều hướng chính">
            {NAVIGATION.map((item) => item.to.includes("#") ? (
              <a key={item.label} href={item.to}>{item.label}</a>
            ) : (
              <NavLink key={item.label} to={item.to} end={item.to === PATHS.SHOP}>{item.label}</NavLink>
            ))}
          </nav>
          <div className="header-actions">
            <NavLink className="header-action header-action--search" to={`${PATHS.SHOP}?focus=search`} aria-label="Tìm kiếm"><FiSearch /></NavLink>
            <button className="header-action header-action--desktop" type="button" aria-label="Tài khoản"><FiUser /></button>
            <button className="header-action header-action--desktop" type="button" aria-label="Sản phẩm yêu thích"><FiHeart /></button>
            <button className="header-action header-cart" type="button" onClick={() => setCartOpen(true)} aria-label={`Giỏ hàng, ${cartCount} sản phẩm`}>
              <FiShoppingBag />
              {cartCount ? <span>{cartCount}</span> : null}
            </button>
          </div>
        </div>
      </header>

      <div className={menuOpen ? "mobile-menu is-open" : "mobile-menu"} aria-hidden={!menuOpen}>
        <div className="mobile-menu__top">
          <BrandLogo compact />
          <button className="icon-button icon-button--light" type="button" onClick={() => setMenuOpen(false)} aria-label="Đóng menu"><FiX /></button>
        </div>
        <nav aria-label="Điều hướng di động">
          {NAVIGATION.map((item, index) => item.to.includes("#") ? (
            <a key={item.label} href={item.to} onClick={() => setMenuOpen(false)}><span>0{index + 1}</span>{item.label}</a>
          ) : (
            <NavLink key={item.label} to={item.to} onClick={() => setMenuOpen(false)}><span>0{index + 1}</span>{item.label}</NavLink>
          ))}
        </nav>
        <p>Serum và mặt nạ Hàn Quốc với hoạt chất rõ ràng, dễ chọn theo nhu cầu da.</p>
      </div>

      <main id="main-content"><Outlet /></main>
      <Footer />
      <CartDrawer />
      {!menuOpen && !cartOpen && <FloatingSupport />}
    </div>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container-wide site-footer__grid">
        <div className="site-footer__brand">
          <BrandLogo />
          <p>Chăm sóc da Hàn Quốc với hoạt chất rõ ràng, kết cấu dễ dùng và mức giá dễ tiếp cận.</p>
        </div>
        <div>
          <h2>Khám phá</h2>
          <NavLink to={PATHS.SHOP}>Tất cả sản phẩm</NavLink>
          <NavLink to={`${PATHS.SHOP}?category=serum`}>Tinh chất</NavLink>
          <NavLink to={`${PATHS.SHOP}?category=mask`}>Mặt nạ</NavLink>
        </div>
        <div>
          <h2>Hỗ trợ</h2>
          <a href="mailto:sales@dermacoon.vn">sales@dermacoon.vn</a>
          <a href="tel:0916163516">0916 163 516</a>
          <span>2/25 Chấn Hưng, P. Tân Hòa, TP.HCM</span>
        </div>
        <div className="site-footer__social">
          <h2>Theo dõi PaxMoly</h2>
          <a href="#instagram" aria-label="Instagram PaxMoly"><FiInstagram /> Instagram</a>
          <p>Nhận gợi ý chu trình và cập nhật sản phẩm mới.</p>
        </div>
      </div>
      <div className="container-wide site-footer__bottom">
        <span>© 2026 PaxMoly Vietnam</span>
        <PicareSignature />
      </div>
    </footer>
  );
}
