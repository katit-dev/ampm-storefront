import { useEffect, useMemo, useRef, useState } from "react";
import { FiSearch, FiSliders, FiX } from "react-icons/fi";
import { useSearchParams } from "react-router-dom";
import ProductCard from "@/components/ProductCard";
import { useProducts } from "@/hooks/data/useProductHooks";
import type { ProductCategory } from "@/types/Product";

type CategoryFilter = ProductCategory | "all";

export default function ShopPage() {
  const [params, setParams] = useSearchParams();
  const requestedCategory = params.get("category");
  const initialCategory: CategoryFilter = requestedCategory === "serum" || requestedCategory === "mask" ? requestedCategory : "all";
  const [category, setCategory] = useState<CategoryFilter>(initialCategory);
  const [search, setSearch] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const query = useProducts({ category, search });

  useEffect(() => {
    if (params.get("focus") === "search") searchRef.current?.focus();
  }, [params]);

  const categories = useMemo(() => [
    { value: "all" as const, label: "Tất cả" },
    { value: "serum" as const, label: "Tinh chất" },
    { value: "mask" as const, label: "Mặt nạ" },
  ], []);

  const changeCategory = (next: CategoryFilter) => {
    setCategory(next);
    const newParams = new URLSearchParams(params);
    newParams.delete("focus");
    if (next === "all") newParams.delete("category"); else newParams.set("category", next);
    setParams(newParams, { replace: true });
  };

  return (
    <div className="shop-page">
      <section className="shop-hero">
        <div className="container-wide shop-hero__inner">
          <div><p className="eyebrow eyebrow--line">Cửa hàng PaxMoly</p><h1>Sản phẩm PaxMoly<br /><em>cho từng nhu cầu da.</em></h1></div>
          <p>Lọc nhanh theo danh mục hoặc tìm theo nhu cầu da. Thành phần, nồng độ hoạt chất và công dụng được trình bày rõ trên từng sản phẩm.</p>
        </div>
      </section>

      <section className="section shop-content">
        <div className="container-wide">
          <div className="shop-toolbar">
            <div className="category-tabs" role="tablist" aria-label="Danh mục sản phẩm">
              {categories.map((item) => (
                <button key={item.value} type="button" role="tab" aria-selected={category === item.value} className={category === item.value ? "is-active" : ""} onClick={() => changeCategory(item.value)}>{item.label}</button>
              ))}
            </div>
            <div className="shop-search">
              <FiSearch aria-hidden="true" />
              <label className="sr-only" htmlFor="product-search">Tìm sản phẩm</label>
              <input ref={searchRef} id="product-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Tìm theo tên hoặc nhu cầu da" />
              {search ? <button type="button" onClick={() => setSearch("")} aria-label="Xóa tìm kiếm"><FiX /></button> : null}
            </div>
          </div>

          <div className="shop-result-meta">
            <p><FiSliders /> {query.data?.length ?? 0} sản phẩm</p>
            <span>Sắp xếp: Nổi bật</span>
          </div>

          {query.isLoading ? (
            <div className="product-grid" aria-label="Đang tải sản phẩm">{Array.from({ length: 8 }, (_, index) => <div className="product-skeleton" key={index} />)}</div>
          ) : query.data?.length ? (
            <div className="product-grid product-grid--shop">{query.data.map((product) => <ProductCard key={product.id} product={product} />)}</div>
          ) : (
            <div className="empty-state"><span><FiSearch /></span><h2>Chưa tìm thấy sản phẩm phù hợp</h2><p>Thử từ khóa khác hoặc xem lại tất cả sản phẩm PaxMoly.</p><button className="button button--outline" type="button" onClick={() => { setSearch(""); changeCategory("all"); }}>Xem tất cả</button></div>
          )}
        </div>
      </section>
    </div>
  );
}
