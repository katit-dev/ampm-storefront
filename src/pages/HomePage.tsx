import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  FiArrowRight,
  FiDroplet,
  FiRefreshCw,
  FiShield,
  FiTruck,
} from "react-icons/fi";
import { Link } from "react-router-dom";
import ProductCard from "@/components/ProductCard";
import PreviewEditableText from "@/components/PreviewEditableText";
import { PATHS } from "@/config/paths";
import { PRODUCTS } from "@/data/products";

const categories = [
  {
    label: "Serum",
    note: "Hoạt chất chuyên sâu",
    image: PRODUCTS[1].image,
    to: `${PATHS.SHOP}?category=serum`,
    tone: "#dceef2",
  },
  {
    label: "Mask Pack",
    note: "Cấp ẩm tức thì",
    image: PRODUCTS[7].image,
    to: `${PATHS.SHOP}?category=mask`,
    tone: "#e7eee9",
  },
  {
    label: "Sản phẩm nổi bật",
    note: "Gợi ý từ PaxMoly",
    image: PRODUCTS[0].image,
    to: `${PATHS.SHOP}?sort=popular`,
    tone: "#e2f1e8",
  },
];

const concerns = [
  ["Da dầu & lỗ chân lông", "Niacinamide + Zinc", PRODUCTS[0]],
  ["Thiếu ẩm & căng khô", "Hyaluronic Acid + B5", PRODUCTS[1]],
  ["Xỉn màu", "Vitamin C + B5", PRODUCTS[3]],
  ["Nếp nhăn sớm", "Retinol + Bakuchiol", PRODUCTS[4]],
] as const;

export default function HomePage() {
  const reduceMotion = useReducedMotion();
  const [subscribed, setSubscribed] = useState(false);
  const featured = PRODUCTS.slice(0, 4);

  return (
    <>
      {import.meta.env.DEV ? <aside className="preview-editor-hint" aria-label="Chế độ xem trước nội dung">Bản xem trước · Nhấp đúp vào chữ để sửa · Refresh để đặt lại</aside> : null}
      <section className="brand-hero">
        <div
          className="brand-hero__glow brand-hero__glow--one"
          aria-hidden="true"
        />
        <div
          className="brand-hero__glow brand-hero__glow--two"
          aria-hidden="true"
        />
        <div className="container-wide brand-hero__grid">
          <motion.div
            className="brand-hero__copy"
            initial={reduceMotion ? false : { opacity: 0, y: 34 }}
            animate={reduceMotion ? {} : { opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="brand-hero__kicker"><PreviewEditableText copyKey="hero-kicker">PaxMoly · Active Series</PreviewEditableText></p>
            <h1>
              <PreviewEditableText copyKey="hero-title-one">Đẹp theo</PreviewEditableText>
              <br />
              <em><PreviewEditableText copyKey="hero-title-two">cách riêng.</PreviewEditableText></em>
            </h1>
            <div className="brand-hero__actions">
              <Link
                className="button button--primary"
                to={`${PATHS.SHOP}?category=serum`}
              >
                Khám phá <FiArrowRight />
              </Link>
            </div>
          </motion.div>

          <motion.div
            className="brand-hero__stage"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.92 }}
            animate={reduceMotion ? {} : { opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          >
            <div
              className="brand-hero__orbit brand-hero__orbit--outer"
              aria-hidden="true"
            />
            <div
              className="brand-hero__orbit brand-hero__orbit--inner"
              aria-hidden="true"
            />
            <span className="brand-hero__microcopy brand-hero__microcopy--top">
              FORMULA / 01—05
            </span>
            <img
              className="brand-hero__product brand-hero__product--left"
              src={PRODUCTS[3].image}
              alt="Vitamin C serum"
            />
            <img
              className="brand-hero__product brand-hero__product--main"
              src={PRODUCTS[0].image}
              alt="Niacinamide serum"
            />
            <img
              className="brand-hero__product brand-hero__product--right"
              src={PRODUCTS[1].image}
              alt="Hyaluronic Acid serum"
            />
          </motion.div>
        </div>
        <div
          className="container-wide brand-hero__footer"
          aria-label="Giá trị thương hiệu"
        >
          <span><PreviewEditableText copyKey="hero-value-one">01 — Công thức rõ ràng</PreviewEditableText></span>
          <span><PreviewEditableText copyKey="hero-value-two">02 — Chăm sóc có chủ đích</PreviewEditableText></span>
          <span><PreviewEditableText copyKey="hero-value-three">03 — Vẻ đẹp tự nhiên</PreviewEditableText></span>
        </div>
      </section>

      <section className="store-assurance" aria-label="Chính sách mua hàng">
        <div className="container-wide store-assurance__grid">
          <article>
            <FiTruck />
            <div>
              <strong><PreviewEditableText copyKey="assurance-shipping-title">Giao hàng toàn quốc</PreviewEditableText></strong>
              <span><PreviewEditableText copyKey="assurance-shipping-note">Phí hiển thị khi thanh toán</PreviewEditableText></span>
            </div>
          </article>
          <article>
            <FiShield />
            <div>
              <strong><PreviewEditableText copyKey="assurance-authentic-title">Sản phẩm chính hãng</PreviewEditableText></strong>
              <span><PreviewEditableText copyKey="assurance-authentic-note">Nhập khẩu từ Hàn Quốc</PreviewEditableText></span>
            </div>
          </article>
          <article>
            <FiRefreshCw />
            <div>
              <strong><PreviewEditableText copyKey="assurance-information-title">Thông tin rõ ràng</PreviewEditableText></strong>
              <span><PreviewEditableText copyKey="assurance-information-note">Thành phần và nồng độ hoạt chất</PreviewEditableText></span>
            </div>
          </article>
          <article>
            <FiDroplet />
            <div>
              <strong><PreviewEditableText copyKey="assurance-advice-title">Tư vấn theo làn da</PreviewEditableText></strong>
              <span><PreviewEditableText copyKey="assurance-advice-note">Chọn đúng hoạt chất</PreviewEditableText></span>
            </div>
          </article>
        </div>
      </section>

      <section className="section best-seller-section" id="ban-chay">
        <div className="container-wide">
          <div className="commerce-heading">
            <div>
              <p className="eyebrow"><PreviewEditableText copyKey="featured-eyebrow">The active edit</PreviewEditableText></p>
              <h2><PreviewEditableText copyKey="featured-title">Công thức nổi bật.</PreviewEditableText></h2>
            </div>
            <Link className="text-link" to={PATHS.SHOP}>
              Xem trọn bộ <FiArrowRight />
            </Link>
          </div>
          <div className="product-grid">
            {featured.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                priority={index < 2}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="section category-section">
        <div className="container-wide">
          <div className="commerce-heading">
            <div>
              <p className="eyebrow"><PreviewEditableText copyKey="categories-eyebrow">The PaxMoly edit</PreviewEditableText></p>
              <h2><PreviewEditableText copyKey="categories-title">Ba thế giới chăm sóc.</PreviewEditableText></h2>
            </div>
            <Link className="text-link" to={PATHS.SHOP}>
              Khám phá tất cả <FiArrowRight />
            </Link>
          </div>
          <div className="category-cards">
            {categories.map((category) => (
              <Link
                key={category.label}
                to={category.to}
                className="category-card"
                style={
                  { "--category-tone": category.tone } as React.CSSProperties
                }
              >
                <div>
                  <span><PreviewEditableText copyKey={`category-note-${category.label}`}>{category.note}</PreviewEditableText></span>
                  <h3><PreviewEditableText copyKey={`category-title-${category.label}`}>{category.label}</PreviewEditableText></h3>
                  <small>
                    Khám phá ngay <FiArrowRight />
                  </small>
                </div>
                <img src={category.image} alt="" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="showcase-ticker" aria-label="Hoạt chất nổi bật">
        <div className="showcase-ticker__track">
          {[0, 1].map((group) => (
            <div key={group} aria-hidden={group === 1}>
              <span>Niacinamide</span>
              <i />
              <span>Hyaluronic Acid</span>
              <i />
              <span>Vitamin C</span>
              <i />
              <span>Collagen</span>
              <i />
              <span>Retinol</span>
              <i />
              <span>Zinc PCA</span>
              <i />
            </div>
          ))}
        </div>
      </section>

      <section className="brand-manifesto" id="active-story">
        <div className="container-wide brand-manifesto__grid">
          <motion.div
            className="brand-manifesto__visual"
            initial={reduceMotion ? false : { opacity: 0, y: 70, rotate: -3 }}
            whileInView={reduceMotion ? {} : { opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="brand-manifesto__number">01</span>
            <div className="brand-manifesto__sun" aria-hidden="true" />
            <img src={PRODUCTS[3].image} alt="PaxMoly Vitamin C Active Serum" />
            <small>BRIGHTENING / DAILY RITUAL</small>
          </motion.div>
          <motion.div
            className="brand-manifesto__copy"
            initial={reduceMotion ? false : { opacity: 0, x: 40 }}
            whileInView={reduceMotion ? {} : { opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.75, delay: reduceMotion ? 0 : 0.1 }}
          >
            <p className="eyebrow"><PreviewEditableText copyKey="story-eyebrow">Beauty in clarity</PreviewEditableText></p>
            <h2>
              <PreviewEditableText copyKey="story-title-one">Không che phủ.</PreviewEditableText>
              <br />
              <PreviewEditableText copyKey="story-title-two">Không phức tạp.</PreviewEditableText>
              <br />
              <em><PreviewEditableText copyKey="story-title-three">Chỉ đủ để da tỏa sáng.</PreviewEditableText></em>
            </h2>
            <p>
              <PreviewEditableText copyKey="story-description">Chúng tôi đặt từng hoạt chất vào đúng vai trò của nó. Nồng độ dễ hiểu, kết cấu dễ dùng và một thiết kế đủ tĩnh để bạn lắng nghe làn da.</PreviewEditableText>
            </p>
            <Link className="text-link" to={PATHS.SHOP}>
              Khám phá triết lý PaxMoly <FiArrowRight />
            </Link>
          </motion.div>
        </div>
      </section>

      <section
        className="serum-showcase"
        aria-labelledby="serum-showcase-title"
      >
        <div className="serum-showcase__wordmark" aria-hidden="true">
          ACTIVE SERUM
        </div>
        <div className="serum-showcase__rings" aria-hidden="true" />
        <div className="container-wide serum-showcase__inner">
          <motion.div
            className="serum-showcase__index"
            initial={reduceMotion ? false : { opacity: 0, x: -30 }}
            whileInView={reduceMotion ? {} : { opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <span>PAXMOLY / ACTIVE SERIES</span>
            <strong>01—05</strong>
            <small>30 ML · MADE IN KOREA</small>
          </motion.div>

          <motion.div
            className="serum-showcase__stage"
            initial={reduceMotion ? false : { opacity: 0, y: 70, scale: 0.94 }}
            whileInView={reduceMotion ? {} : { opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          >
            <img
              className="serum-showcase__product serum-showcase__product--left"
              src={PRODUCTS[3].image}
              alt=""
            />
            <img
              className="serum-showcase__product serum-showcase__product--center"
              src={PRODUCTS[0].image}
              alt="PaxMoly Active Serum Collection"
            />
            <img
              className="serum-showcase__product serum-showcase__product--right"
              src={PRODUCTS[1].image}
              alt=""
            />
            <span className="serum-showcase__caption">
              CONCENTRATED · LIGHTWEIGHT · DAILY CARE
            </span>
          </motion.div>

          <motion.div
            className="serum-showcase__copy"
            initial={reduceMotion ? false : { opacity: 0, x: 34 }}
            whileInView={reduceMotion ? {} : { opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{
              duration: 0.7,
              delay: reduceMotion ? 0 : 0.12,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <p className="eyebrow"><PreviewEditableText copyKey="serum-eyebrow">Dòng Active Serum</PreviewEditableText></p>
            <h2 id="serum-showcase-title">
              <PreviewEditableText copyKey="serum-title-one">Mỗi nhu cầu da,</PreviewEditableText>
              <br />
              <PreviewEditableText copyKey="serum-title-two">một công thức rõ ràng.</PreviewEditableText>
            </h2>
            <p>
              <PreviewEditableText copyKey="serum-description">Chọn theo hoạt chất và tình trạng da. Mỗi công thức đều có nồng độ, công dụng và hướng dẫn sử dụng cụ thể.</PreviewEditableText>
            </p>
            <div className="serum-showcase__actives">
              <span>15% Niacinamide</span>
              <span>10% Hyaluronic Acid</span>
              <span>15% Vitamin C</span>
            </div>
            <Link
              className="button button--primary"
              to={`${PATHS.SHOP}?category=serum`}
            >
              Xem dòng serum <FiArrowRight />
            </Link>
          </motion.div>
        </div>
      </section>

      <section className="section concern-section">
        <div className="container-wide">
          <div className="commerce-heading commerce-heading--center">
            <div>
              <p className="eyebrow"><PreviewEditableText copyKey="concern-eyebrow">Chọn theo nhu cầu da</PreviewEditableText></p>
              <h2><PreviewEditableText copyKey="concern-title">Da bạn đang cần gì?</PreviewEditableText></h2>
              <p><PreviewEditableText copyKey="concern-description">Chọn vấn đề da để xem hoạt chất và sản phẩm phù hợp.</PreviewEditableText></p>
            </div>
          </div>
          <div className="concern-grid">
            {concerns.map(([title, ingredient, product]) => (
              <Link
                key={title}
                to={`/san-pham/${product.slug}`}
                className="concern-card"
              >
                <div>
                  <span>{title}</span>
                  <strong>{ingredient}</strong>
                  <small>
                    Xem sản phẩm <FiArrowRight />
                  </small>
                </div>
                <img src={product.image} alt="" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bundle-banner">
        <div className="container-wide bundle-banner__inner">
          <div className="bundle-banner__copy">
            <p className="eyebrow"><PreviewEditableText copyKey="mask-eyebrow">Chăm sóc hằng tuần</PreviewEditableText></p>
            <h2>
              <PreviewEditableText copyKey="mask-title-one">Chọn mặt nạ</PreviewEditableText>
              <br />
              <PreviewEditableText copyKey="mask-title-two">theo nhu cầu da</PreviewEditableText>
            </h2>
            <p>
              <PreviewEditableText copyKey="mask-description">Cấp ẩm, làm dịu hoặc chăm sóc độ săn chắc. Chọn loại mặt nạ phù hợp với tình trạng da hiện tại.</PreviewEditableText>
            </p>
            <Link
              className="button button--light"
              to={`${PATHS.SHOP}?category=mask`}
            >
              Chọn mặt nạ <FiArrowRight />
            </Link>
          </div>
          <div className="bundle-banner__visual">
            <img src={PRODUCTS[7].image} alt="Super Aqua Mask Pack" />
            <img src={PRODUCTS[9].image} alt="Real Retinol Mask Pack" />
            <img src={PRODUCTS[10].image} alt="Real Green Tea Mask Pack" />
          </div>
        </div>
      </section>

      <section className="newsletter newsletter--commerce">
        <div className="container-wide newsletter__inner">
          <div>
            <p className="eyebrow"><PreviewEditableText copyKey="newsletter-eyebrow">Thông tin từ PaxMoly</PreviewEditableText></p>
            <h2><PreviewEditableText copyKey="newsletter-title">Cập nhật sản phẩm mới.</PreviewEditableText></h2>
            <span>
              <PreviewEditableText copyKey="newsletter-description">Đăng ký để nhận thông tin sản phẩm và hướng dẫn sử dụng.</PreviewEditableText>
            </span>
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setSubscribed(true);
            }}
          >
            <label className="sr-only" htmlFor="newsletter-email">
              Email
            </label>
            <input
              id="newsletter-email"
              type="email"
              placeholder={
                subscribed ? "Đã đăng ký thành công" : "Email của bạn"
              }
              autoComplete="email"
              disabled={subscribed}
              required
            />
            <button type="submit" aria-label="Đăng ký nhận tin">
              <FiArrowRight />
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
