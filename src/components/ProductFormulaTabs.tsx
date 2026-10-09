import { useId, useRef, useState, type KeyboardEvent } from "react";
import type { Product } from "@/types/Product";

const FORMULA_TABS = [
  { id: "overview", label: "Tổng quan sản phẩm" },
  { id: "ingredients", label: "Hoạt chất nổi bật" },
  { id: "usage", label: "Hướng dẫn sử dụng" },
  { id: "benefits", label: "Hiệu quả" },
  { id: "description", label: "Thành phần" },
] as const;

type FormulaTabId = (typeof FORMULA_TABS)[number]["id"];

export default function ProductFormulaTabs({ product }: { product: Product }) {
  const [activeTab, setActiveTab] = useState<FormulaTabId>("overview");
  const id = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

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
    tabRefs.current[nextIndex]?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  function renderContent(tab: FormulaTabId) {
    const content: Record<FormulaTabId, string> = {
      overview: product.description || "Chưa có tổng quan sản phẩm.",
      ingredients: product.ingredients.join("\n\n") || "Chưa có hoạt chất nổi bật.",
      usage: product.usageInstructions || "Chưa có hướng dẫn sử dụng.",
      benefits: product.benefits.join("\n\n") || "Chưa có thông tin hiệu quả.",
      description: product.fullIngredients || "Chưa có thành phần.",
    };
    return <p className="formula-story__text">{content[tab]}</p>;
  }

  return (
    <div className="formula-story__copy">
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
