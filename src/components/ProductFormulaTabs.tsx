import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { FiCheck, FiChevronDown } from "react-icons/fi";
import type { Product } from "@/types/Product";

const FORMULA_TABS = [
  { id: "overview", label: "Tổng quan sản phẩm" },
  { id: "ingredients", label: "Hoạt chất nổi bật" },
  { id: "usage", label: "Hướng dẫn sử dụng" },
  { id: "benefits", label: "Hiệu quả" },
  { id: "description", label: "Mô tả" },
] as const;

type FormulaTabId = (typeof FORMULA_TABS)[number]["id"];

function FormulaIngredients({
  ingredients,
}: {
  ingredients: Product["ingredients"];
}) {
  return (
    <div className="formula-story__ingredients">
      {ingredients.map((ingredient, index) => (
        <span key={ingredient}>
          <small>{String(index + 1).padStart(2, "0")}</small>
          {ingredient}
        </span>
      ))}
    </div>
  );
}

export default function ProductFormulaTabs({ product }: { product: Product }) {
  const [activeTab, setActiveTab] = useState<FormulaTabId>("overview");
  const id = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [highlightedOption, setHighlightedOption] = useState(0);
  const mobileNavRef = useRef<HTMLDivElement>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);
  const activeIndex = FORMULA_TABS.findIndex((tab) => tab.id === activeTab);

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    function closeOutside(event: Event) {
      if (
        event.target instanceof Node &&
        !mobileNavRef.current?.contains(event.target)
      ) {
        setIsMobileMenuOpen(false);
      }
    }

    const mobileQuery = window.matchMedia("(max-width: 620px)");
    function closeOnDesktop(event: MediaQueryListEvent) {
      if (!event.matches) setIsMobileMenuOpen(false);
    }

    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    mobileQuery.addEventListener("change", closeOnDesktop);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      mobileQuery.removeEventListener("change", closeOnDesktop);
    };
  }, [isMobileMenuOpen]);

  function selectMobileOption(index: number) {
    setActiveTab(FORMULA_TABS[index].id);
    setIsMobileMenuOpen(false);
    mobileTriggerRef.current?.focus({ preventScroll: true });
  }

  function handleMobileKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp":
        event.preventDefault();
        setHighlightedOption(
          isMobileMenuOpen
            ? Math.max(
                0,
                Math.min(
                  FORMULA_TABS.length - 1,
                  highlightedOption + (event.key === "ArrowDown" ? 1 : -1),
                ),
              )
            : activeIndex,
        );
        setIsMobileMenuOpen(true);
        break;
      case "Home":
      case "End":
        event.preventDefault();
        setHighlightedOption(
          event.key === "Home" ? 0 : FORMULA_TABS.length - 1,
        );
        setIsMobileMenuOpen(true);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        if (isMobileMenuOpen) {
          selectMobileOption(highlightedOption);
        } else {
          setHighlightedOption(activeIndex);
          setIsMobileMenuOpen(true);
        }
        break;
      case "Escape":
        event.preventDefault();
        setIsMobileMenuOpen(false);
        break;
      case "Tab":
        setIsMobileMenuOpen(false);
        break;
    }
  }

  function handleTabKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    let nextIndex: number;
    switch (event.key) {
      case "ArrowRight":
        nextIndex = (index + 1) % FORMULA_TABS.length;
        break;
      case "ArrowLeft":
        nextIndex = (index - 1 + FORMULA_TABS.length) % FORMULA_TABS.length;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = FORMULA_TABS.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    setActiveTab(FORMULA_TABS[nextIndex].id);
    tabRefs.current[nextIndex]?.focus({ preventScroll: true });
  }

  function renderContent(tab: FormulaTabId) {
    switch (tab) {
      case "overview":
        return (
          <>
            <p className="eyebrow">Inside the formula · {product.volume}</p>
            <h2>
              Một hoạt chất chính.
              <br />
              <em>Một mục tiêu rõ ràng.</em>
            </h2>
            <p>{product.description}</p>
            <FormulaIngredients ingredients={product.ingredients} />
          </>
        );
      case "ingredients":
        return (
          <>
            <p className="eyebrow">Inside the formula · {product.volume}</p>
            <h2>
              Hoạt chất
              <br />
              <em>nổi bật.</em>
            </h2>
            <FormulaIngredients ingredients={product.ingredients} />
          </>
        );
      case "usage":
        return (
          <>
            <p className="eyebrow">Daily ritual · {product.volume}</p>
            <h2>
              Hướng dẫn
              <br />
              <em>sử dụng.</em>
            </h2>
            <p>Hướng dẫn sử dụng đang được cập nhật.</p>
          </>
        );
      case "benefits":
        return (
          <>
            <p className="eyebrow">{product.shortName}</p>
            <h2>
              Hiệu quả
              <br />
              <em>chăm sóc.</em>
            </h2>
            <ul className="benefit-list">
              {product.benefits.map((benefit) => (
                <li key={benefit}>
                  <FiCheck aria-hidden="true" /> {benefit}
                </li>
              ))}
            </ul>
          </>
        );
      case "description":
        return (
          <>
            <p className="eyebrow">{product.name}</p>
            <h2>
              Mô tả
              <br />
              <em>sản phẩm.</em>
            </h2>
            <p>{product.description}</p>
          </>
        );
    }
  }

  return (
    <div className="formula-story__copy">
      <div className="formula-story__mobile-nav" ref={mobileNavRef}>
        <span className="formula-story__mobile-label">Thông tin sản phẩm</span>
        <button
          ref={mobileTriggerRef}
          className="formula-story__mobile-trigger"
          type="button"
          role="combobox"
          aria-label="Thông tin sản phẩm"
          aria-haspopup="listbox"
          aria-expanded={isMobileMenuOpen}
          aria-controls={`${id}-mobile-options`}
          aria-activedescendant={
            isMobileMenuOpen
              ? `${id}-${FORMULA_TABS[highlightedOption].id}-option`
              : undefined
          }
          onClick={() => {
            setHighlightedOption(activeIndex);
            setIsMobileMenuOpen(!isMobileMenuOpen);
          }}
          onKeyDown={handleMobileKeyDown}
        >
          <span>{FORMULA_TABS[activeIndex].label}</span>
          <FiChevronDown aria-hidden="true" />
        </button>
        {isMobileMenuOpen && (
          <div
            id={`${id}-mobile-options`}
            className="formula-story__mobile-options"
            role="listbox"
            aria-label="Thông tin sản phẩm"
          >
            {FORMULA_TABS.map((tab, index) => (
              <button
                key={tab.id}
                id={`${id}-${tab.id}-option`}
                className="formula-story__mobile-option"
                type="button"
                role="option"
                aria-selected={activeTab === tab.id}
                aria-controls={`${id}-${tab.id}-panel`}
                data-highlighted={highlightedOption === index}
                tabIndex={-1}
                onPointerMove={() => setHighlightedOption(index)}
                onClick={() => selectMobileOption(index)}
              >
                <span>{tab.label}</span>
                {activeTab === tab.id && <FiCheck aria-hidden="true" />}
              </button>
            ))}
          </div>
        )}
      </div>
      <div
        className="formula-story__tabs"
        role="tablist"
        aria-label="Thông tin sản phẩm"
      >
        {FORMULA_TABS.map((tab, index) => (
          <button
            key={tab.id}
            ref={(element) => {
              tabRefs.current[index] = element;
            }}
            id={`${id}-${tab.id}-tab`}
            className="formula-story__tab"
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`${id}-${tab.id}-panel`}
            tabIndex={activeTab === tab.id ? 0 : -1}
            onClick={() => setActiveTab(tab.id)}
            onKeyDown={(event) => handleTabKeyDown(event, index)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="formula-story__panels">
        {FORMULA_TABS.map((tab) => (
          <div
            key={tab.id}
            id={`${id}-${tab.id}-panel`}
            className={
              activeTab === tab.id
                ? "formula-story__panel is-active"
                : "formula-story__panel"
            }
            role="tabpanel"
            aria-labelledby={`${id}-${tab.id}-tab`}
            aria-hidden={activeTab !== tab.id}
            inert={activeTab !== tab.id}
            tabIndex={activeTab === tab.id ? 0 : -1}
          >
            {renderContent(tab.id)}
          </div>
        ))}
      </div>
    </div>
  );
}
