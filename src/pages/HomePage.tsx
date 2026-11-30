import { FiArrowRight } from "react-icons/fi";
import { Link } from "react-router-dom";
import LocalFlashSaleControls from "@/components/LocalFlashSaleControls";
import ProductCard from "@/components/ProductCard";
import StoreAssurance from "@/components/StoreAssurance";
import CmsLink from "@/components/CmsLink";
import { PATHS } from "@/config/paths";
import { useCmsContent } from "@/hooks/data/useCmsContent";
import { catalogProducts } from "@/apis/product.service";
import {
  CmsBanner,
  CmsFlashSales,
  CmsSkinNeeds,
  CmsNewsletter,
} from "@/components/CmsSections";

export default function HomePage() {
  const cms = useCmsContent("home");
  const content = cms.data?.content;
  if (cms.isError)
    return (
      <div className="empty-state empty-state--page" role="alert">
        <h1>Không thể tải nội dung website</h1>
        <p>Vui lòng thử tải lại nội dung AMPM.</p>
        <button
          className="button button--outline"
          onClick={() => void cms.refetch()}
        >
          Thử lại
        </button>
      </div>
    );
  if (!content)
    return (
      <div
        className="detail-loading"
        role="status"
        aria-label="Đang tải nội dung AMPM"
      />
    );
  const products = catalogProducts(content);
  const featured = products.filter((product) => product.isFeatured);

  return (
    <>
      <h1 className="sr-only">AMPM Skincare · Chăm sóc da sáng và tối</h1>
      {content.banners
        ?.filter((item) => item.isActive)
        .map((item, index) => (
          <CmsBanner
            key={item.id}
            item={item}
            className="ampm-campaign"
            imageLoading={index === 0 ? "eager" : "lazy"}
          />
        ))}
      <StoreAssurance />
      {import.meta.env.DEV && <LocalFlashSaleControls />}
      <CmsFlashSales
        items={content.flashSales}
        productTypes={content.productTypes}
      />
      {featured.length > 0 && (
        <section
          className="ampm-section ampm-selection"
          id="san-pham-noi-bat"
          aria-labelledby="ampm-selection-title"
        >
          <div className="container-wide">
            <div className="ampm-heading">
              <div>
                <p className="ampm-kicker">KHÁM PHÁ AMPM</p>
                <h2 id="ampm-selection-title">Sản phẩm nổi bật</h2>
              </div>
              <Link className="ampm-link" to={PATHS.SHOP}>
                Xem tất cả sản phẩm <FiArrowRight aria-hidden="true" />
              </Link>
            </div>
            <div className="ampm-product-grid">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}
      <CmsSkinNeeds
        section={content.skinNeedSection}
        items={content.skinNeeds}
        id={cms.isLocal ? "chon-theo-nhu-cau" : undefined}
      />
      {content.featuredLines
        ?.filter((item) => item.isActive)
        .map((item) => {
          const line = content.productLines?.find(
            (candidate) => candidate.id === item.productLineId,
          );
          if (!line) return null;
          const selectedIds = item.products?.length
            ? new Set(item.products.map((product) => product.id))
            : null;
          const lineProducts = products.filter(
            (product) =>
              product.productLineId === line.id &&
              (!selectedIds || selectedIds.has(product.id)),
          );
          const collectionUrl =
            PATHS.SHOP +
            "?collection=" +
            encodeURIComponent(line.slug || line.code || line.id);
          return (
            <section
              key={item.id}
              className="ampm-section featured-line-promo"
              data-cms-record={item.id}
              data-cms-module="featuredLines"
              aria-labelledby={item.id + "-title"}
            >
              <div className="container-wide featured-line-promo__layout">
                <div className="featured-line-promo__copy">
                  <p className="ampm-kicker">DÒNG SẢN PHẨM NỔI BẬT</p>
                  <h2 id={item.id + "-title"}>{item.title || line.name}</h2>
                  {item.description && (
                    <p className="featured-line-promo__description">
                      {item.description}
                    </p>
                  )}
                  <CmsLink
                    className="button button--primary"
                    to={item.buttonLinkUrl?.trim() || collectionUrl}
                    openInNewTab={item.openInNewTab}
                  >
                    {item.buttonLabel || "Xem dòng sản phẩm"}{" "}
                    <FiArrowRight aria-hidden="true" />
                  </CmsLink>
                </div>
                {lineProducts.length > 0 ? (
                  <div className="featured-line-promo__products">
                    {lineProducts.map((product) => (
                      <Link
                        key={product.id}
                        className="featured-line-promo__product"
                        to={PATHS.product(product.slug)}
                        aria-label={"Xem " + product.name}
                      >
                        <img
                          src={product.image}
                          alt={product.name}
                          loading="lazy"
                          width="800"
                          height="800"
                        />
                        <span>{product.name}</span>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p>Chưa có sản phẩm đã xuất bản trong dòng này.</p>
                )}
              </div>
            </section>
          );
        })}
      <CmsBanner
        item={content.underBanner}
        module="underBanner"
        className="ampm-campaign ampm-campaign--secondary"
        imageLoading="lazy"
      />
      <CmsNewsletter item={content.newsletter} />
    </>
  );
}
