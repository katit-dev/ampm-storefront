import { useSetAtom } from "jotai";
import { FiArrowUpRight, FiPlus } from "react-icons/fi";
import { Link } from "react-router-dom";
import { PATHS } from "@/config/paths";
import { addToCartAtom } from "@/stores/cartStore";
import type { Product } from "@/types/Product";
import { getDiscountPercent } from "@/utils/pricing";

const price = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

export default function ProductCard({
  product,
  priority = false,
  showSold = false,
}: {
  product: Product;
  priority?: boolean;
  showSold?: boolean;
}) {
  const addToCart = useSetAtom(addToCartAtom);
  const discountPercent = getDiscountPercent(
    product.price,
    product.compareAtPrice,
  );

  return (
    <article
      className={`product-card${product.cardImageTreatment ? ` product-card--${product.cardImageTreatment}` : ""}`}
    >
      <Link
        to={PATHS.product(product.slug)}
        className="product-card__media"
        style={{ "--product-tone": product.tone } as React.CSSProperties}
        aria-label={`Xem ${product.name}`}
      >
        {product.badge ? (
          <span className={`product-card__badge${showSold && product.sampleBestseller ? " product-card__badge--stacked" : ""}`}>{product.badge}</span>
        ) : null}
        {showSold && product.sampleBestseller ? (
          <span className="product-card__bestseller">
            Bestseller
          </span>
        ) : null}
        {discountPercent ? (
          <span className="product-card__sale">Giảm {discountPercent}%</span>
        ) : null}
        <img
          src={product.image}
          alt={product.name}
          loading={priority ? "eager" : "lazy"}
        />
        <span className="product-card__view" aria-hidden="true">
          <FiArrowUpRight />
        </span>
      </Link>
      <div className="product-card__body">
        <div className="product-card__info">
          <p className="eyebrow">
            {product.categoryLabel} · {product.concern}
          </p>
          <Link
            to={PATHS.product(product.slug)}
            className="product-card__title"
          >
            {product.name}
          </Link>
          <p className="product-card__subtitle">{product.shortName}</p>
          {showSold && product.sampleSoldCount !== undefined ? (
            <p className="product-card__sold">
              Đã bán <strong>{new Intl.NumberFormat("vi-VN").format(product.sampleSoldCount)}</strong>
            </p>
          ) : null}
        </div>
        <div className="product-card__bottom">
          <div className="product-card__price">
            <strong>{price.format(product.price)}</strong>
            {discountPercent && product.compareAtPrice ? (
              <del
                aria-label={`Giá gốc ${price.format(product.compareAtPrice)}`}
              >
                {price.format(product.compareAtPrice)}
              </del>
            ) : null}
          </div>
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
