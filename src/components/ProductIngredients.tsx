import { FiChevronDown } from "react-icons/fi";

export default function ProductIngredients({ ingredients }: { ingredients: string[] }) {
  const items = ingredients.map(value => value.trim()).filter(Boolean);
  if (!items.length) return null;
  return <div className="product-ingredients">
    <div className="ingredient-row">
      {items.slice(0, 3).map((ingredient, index) => <span key={index}>{ingredient}</span>)}
    </div>
    {items.length > 3 && <details className="product-ingredients__more">
      <summary>
        <span className="product-ingredients__show">Xem thêm {items.length - 3} hoạt chất</span>
        <span className="product-ingredients__hide">Thu gọn hoạt chất</span>
        <FiChevronDown aria-hidden="true" />
      </summary>
      <div className="ingredient-row ingredient-row--extra">
        {items.slice(3).map((ingredient, index) => <span key={index}>{ingredient}</span>)}
      </div>
    </details>}
  </div>;
}
