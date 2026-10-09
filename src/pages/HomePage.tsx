import { Fragment } from "react";
import { FiArrowRight } from "react-icons/fi";
import { Link } from "react-router-dom";
import ProductCard from "@/components/ProductCard";
import StoreAssurance from "@/components/StoreAssurance";
import { PATHS } from "@/config/paths";
import { catalogProducts } from "@/apis/product.service";
import { useCmsContent } from "@/hooks/data/useCmsContent";
import { CmsBanner, CmsFlashSales, CmsSkinNeeds, CmsNewsletter } from "@/components/CmsSections";

export default function HomePage() {
  const cms = useCmsContent("home");
  const content = cms.data?.content;
  if (cms.isError) return <div className="empty-state empty-state--page" role="alert"><h1>Không thể tải nội dung website</h1><p>Vui lòng kiểm tra kết nối CMS.</p><button className="button button--outline" onClick={() => void cms.refetch()}>Thử lại</button></div>;
  if (!content) return <div className="detail-loading" role="status" aria-label="Đang tải nội dung CMS" />;
  const products = catalogProducts(content);
  const featured = products.filter(product => product.isFeatured);
  return <>
    {content.banners?.map(item => <CmsBanner key={item.id} item={item} />)}
    <StoreAssurance />
    {featured.length > 0 && <section className="section best-seller-section" id="ban-chay"><div className="container-wide">
      <div className="commerce-heading"><h2>Sản phẩm nổi bật</h2><Link className="text-link" to={PATHS.SHOP}>Xem sản phẩm <FiArrowRight /></Link></div>
      <div className="product-grid">{featured.map(product => <ProductCard key={product.id} product={product} />)}</div>
    </div></section>}
    <CmsFlashSales items={content.flashSales} />
    <CmsSkinNeeds section={content.skinNeedSection} items={content.skinNeeds} />
    {content.featuredLines?.map(item => {
      const lineProducts = products.filter(product => product.productLineId === item.productLineId);
      return <Fragment key={item.id}><CmsBanner item={item} module="featuredLines" />
        {lineProducts.length > 0 && <section className="section"><div className="container-wide"><div className="product-grid">{lineProducts.map(product => <ProductCard key={product.id} product={product} />)}</div></div></section>}
      </Fragment>;
    })}
    <CmsBanner item={content.underBanner} module="underBanner" />
    <CmsNewsletter item={content.newsletter} />
  </>;
}
