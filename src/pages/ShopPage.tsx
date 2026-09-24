import { useEffect, useMemo, useRef, useState } from "react";
import { FiSearch, FiSliders, FiX } from "react-icons/fi";
import { useSearchParams } from "react-router-dom";
import ProductCard from "@/components/ProductCard";
import { PRODUCTS } from "@/data/products";
import { useProducts } from "@/hooks/data/useProductHooks";
import type { ProductCategory } from "@/types/Product";

type CategoryFilter = ProductCategory | "all";
type SortOrder = "featured" | "priceAsc" | "priceDesc";
const concerns = [...new Set(PRODUCTS.map((product) => product.concern))];
const MAX_PRICE = Math.ceil(Math.max(...PRODUCTS.map((product) => product.price)) / 50000) * 50000;
const formatPrice = (value: number) => `${new Intl.NumberFormat("vi-VN").format(value)} ₫`;

export default function ShopPage() {
  const [params, setParams] = useSearchParams();
  const requestedCategory = params.get("category");
  const initialCategory: CategoryFilter = requestedCategory === "serum" || requestedCategory === "mask" ? requestedCategory : "all";
  const [category, setCategory] = useState<CategoryFilter>(initialCategory);
  const [draftCategory, setDraftCategory] = useState<CategoryFilter>(initialCategory);
  const [search, setSearch] = useState("");
  const [concern, setConcern] = useState("");
  const [draftConcern, setDraftConcern] = useState("");
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE);
  const [draftMinPrice, setDraftMinPrice] = useState(0);
  const [draftMaxPrice, setDraftMaxPrice] = useState(MAX_PRICE);
  const [filterOpen, setFilterOpen] = useState(false);
  const [discountOnly, setDiscountOnly] = useState(false);
  const [draftDiscountOnly, setDraftDiscountOnly] = useState(false);
  const [sort, setSort] = useState<SortOrder>("featured");
  const [draftSort, setDraftSort] = useState<SortOrder>("featured");
  const searchRef = useRef<HTMLInputElement>(null);
  const filterPopoverRef = useRef<HTMLDivElement>(null);
  const filterTriggerRef = useRef<HTMLButtonElement>(null);
  const query = useProducts({ category, search, concern, minPrice: minPrice || undefined, maxPrice: maxPrice < MAX_PRICE ? maxPrice : undefined, discountOnly, sort });

  useEffect(() => {
    if (params.get("focus") === "search") searchRef.current?.focus();
  }, [params]);

  useEffect(() => {
    if (!filterOpen) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!filterPopoverRef.current?.contains(event.target as Node)) setFilterOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setFilterOpen(false);
        filterTriggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [filterOpen]);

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

  const clearFilters = () => {
    setSearch("");
    setConcern("");
    setDraftConcern("");
    setMinPrice(0);
    setMaxPrice(MAX_PRICE);
    setDraftMinPrice(0);
    setDraftMaxPrice(MAX_PRICE);
    setFilterOpen(false);
    setDiscountOnly(false);
    setDraftDiscountOnly(false);
    setSort("featured");
    setDraftSort("featured");
    setDraftCategory("all");
    changeCategory("all");
  };

  const activeFilterCount = Number(category !== "all") + Number(Boolean(concern)) + Number(minPrice > 0 || maxPrice < MAX_PRICE) + Number(discountOnly) + Number(sort !== "featured");
  const openFilters = () => {
    if (filterOpen) { setFilterOpen(false); return; }
    setDraftCategory(category);
    setDraftConcern(concern);
    setDraftMinPrice(minPrice);
    setDraftMaxPrice(maxPrice);
    setDraftDiscountOnly(discountOnly);
    setDraftSort(sort);
    setFilterOpen(true);
  };
  const applyFilters = () => {
    changeCategory(draftCategory);
    setConcern(draftConcern);
    setMinPrice(draftMinPrice);
    setMaxPrice(draftMaxPrice);
    setDiscountOnly(draftDiscountOnly);
    setSort(draftSort);
    setFilterOpen(false);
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
            <div className="shop-filter-anchor" ref={filterPopoverRef}>
              <button ref={filterTriggerRef} type="button" className="shop-filter-trigger" aria-expanded={filterOpen} aria-controls="shop-filter-popover" onClick={openFilters}>
                <FiSliders aria-hidden="true" /> Bộ lọc {activeFilterCount > 0 ? <span className="shop-filter-trigger__count">{activeFilterCount}</span> : null}
              </button>
              {filterOpen ? (
                <div className="shop-filter-popover" id="shop-filter-popover" role="group" aria-label="Bộ lọc sản phẩm">
                  <div className="shop-filter-popover__top"><h2>Lọc sản phẩm</h2><button type="button" aria-label="Đóng bộ lọc" onClick={() => setFilterOpen(false)}><FiX /></button></div>
                  <label className="shop-filter-field">Danh mục
                    <select value={draftCategory} onChange={(event) => setDraftCategory(event.target.value as CategoryFilter)}>{categories.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select>
                  </label>
                  <label className="shop-filter-field">Nhu cầu da
                    <select value={draftConcern} onChange={(event) => setDraftConcern(event.target.value)}><option value="">Tất cả nhu cầu</option>{concerns.map((item) => <option key={item} value={item}>{item}</option>)}</select>
                  </label>
                  <div className="shop-filter-price" role="group" aria-label="Khoảng giá">
                    <strong>Khoảng giá</strong>
                    <label>Giá từ <span>{formatPrice(draftMinPrice)}</span><input type="range" aria-label="Giá tối thiểu" min="0" max={MAX_PRICE} step="1000" value={draftMinPrice} onChange={(event) => setDraftMinPrice(Math.min(Number(event.target.value), draftMaxPrice))} /></label>
                    <label>Đến <span>{formatPrice(draftMaxPrice)}</span><input type="range" aria-label="Giá tối đa" min="0" max={MAX_PRICE} step="1000" value={draftMaxPrice} onChange={(event) => setDraftMaxPrice(Math.max(Number(event.target.value), draftMinPrice))} /></label>
                  </div>
                  <label className="shop-filter-field">Sắp xếp
                    <select value={draftSort} onChange={(event) => setDraftSort(event.target.value as SortOrder)}><option value="featured">Nổi bật</option><option value="priceAsc">Giá thấp đến cao</option><option value="priceDesc">Giá cao đến thấp</option></select>
                  </label>
                  <label className="shop-filter-discount"><input type="checkbox" checked={draftDiscountOnly} onChange={(event) => setDraftDiscountOnly(event.target.checked)} /> Đang giảm giá</label>
                  <div className="shop-filter-actions"><button type="button" onClick={clearFilters}>Xóa bộ lọc</button><button type="button" onClick={applyFilters}>Áp dụng</button></div>
                </div>
              ) : null}
            </div>
            <div className="shop-search">
              <FiSearch aria-hidden="true" />
              <label className="sr-only" htmlFor="product-search">Tìm sản phẩm</label>
              <input ref={searchRef} id="product-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Tìm theo tên hoặc nhu cầu da" />
              {search ? <button type="button" onClick={() => setSearch("")} aria-label="Xóa tìm kiếm"><FiX /></button> : null}
            </div>
          </div>

          <div className="shop-result-meta">
            <p aria-live="polite"><FiSliders /> {query.isLoading ? "Đang lọc sản phẩm…" : `${query.data?.length ?? 0} sản phẩm`}</p>
            <p>Số đã bán: dữ liệu mẫu</p>
          </div>

          {query.isLoading ? (
            <div className="product-grid" aria-label="Đang tải sản phẩm">{Array.from({ length: 8 }, (_, index) => <div className="product-skeleton" key={index} />)}</div>
          ) : query.data?.length ? (
            <div className="product-grid product-grid--shop">{query.data.map((product) => <ProductCard key={product.id} product={product} showSold />)}</div>
          ) : (
            <div className="empty-state"><span><FiSearch /></span><h2>Chưa tìm thấy sản phẩm phù hợp</h2><p>Thử lựa chọn lọc khác hoặc xem lại tất cả sản phẩm PaxMoly.</p><button className="button button--outline" type="button" onClick={clearFilters}>Xem tất cả</button></div>
          )}
        </div>
      </section>
    </div>
  );
}
