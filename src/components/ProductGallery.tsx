import { useState } from "react";
import { FiZoomIn } from "react-icons/fi";
import { useProductPreview } from "@/hooks/useProductPreview";
import type { Product } from "@/types/Product";

export default function ProductGallery({ product }: { product: Product }) {
  const images = [...new Map([
    { url: product.image, alt: product.name },
    ...(product.gallery || []),
  ].filter(image => image.url).map(image => [image.url, image])).values()];
  const [selection, setSelection] = useState({ productId: product.id, url: product.image });
  const selected = images.find(image => selection.productId === product.id && image.url === selection.url) || images[0];
  const preview = useProductPreview(selected ? { ...product, image: selected.url } : undefined);
  if (!selected) return null;

  return <>
    <img className="product-gallery__image" src={selected.url} alt={selected.alt || product.name} {...preview.imageHold} />
    <button type="button" className="product-preview-button" aria-label={`Giữ để xem ảnh ${product.name}`} {...preview.imageHold} onClick={event => event.preventDefault()}>
      <FiZoomIn aria-hidden="true" /> Giữ để xem
    </button>
    {images.length > 1 && <div className="product-gallery__thumbnails" role="group" aria-label="Ảnh sản phẩm">
      {images.map((image, index) => <button key={image.url} type="button" aria-label={`Xem ảnh ${index + 1} của ${product.name}`} aria-pressed={selected.url === image.url}
        onClick={() => setSelection({ productId: product.id, url: image.url })}>
        <img src={image.url} alt="" loading="lazy" width="72" height="72" />
      </button>)}
    </div>}
  </>;
}
