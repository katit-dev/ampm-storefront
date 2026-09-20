import { useSetAtom } from "jotai";
import { FiArrowUpRight, FiPlus } from "react-icons/fi";
import { Link } from "react-router-dom";
import { PATHS } from "@/config/paths";
import { addToCartAtom } from "@/stores/cartStore";
import type { Product } from "@/types/Product";

const price = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

export default function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const addToCart = useSetAtom(addToCartAtom);

  return (
    <article className="product-card">
      <Link
        to={PATHS.product(product.slug)}
        className="product-card__media"
        style={{ "--product-tone": product.tone } as React.CSSProperties}
        aria-label={`Xem ${product.name}`}
      >
        {product.badge ? <span className="product-card__badge">{product.badge}</span> : null}
        <img src={product.image} alt={product.name} loading={priority ? "eager" : "lazy"} />
        <span className="product-card__view" aria-hidden="true"><FiArrowUpRight /></span>
      </Link>
      <div className="product-card__body">
        <div>
          <p className="eyebrow">{product.categoryLabel} · {product.concern}</p>
          <Link to={PATHS.product(product.slug)} className="product-card__title">{product.name}</Link>
          <p className="product-card__subtitle">{product.shortName}</p>
        </div>
        <div className="product-card__bottom">
          <strong>{price.format(product.price)}</strong>
          <button
            type="button"
            className="icon-button icon-button--add"
            onClick={() => addToCart(product.id)}
            aria-label={`Thêm ${product.name} vào giỏ`}
          >
            <FiPlus />
          </button>
        </div>
      </div>
    </article>
  );
}
