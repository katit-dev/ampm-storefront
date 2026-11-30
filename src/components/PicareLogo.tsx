import { useState } from "react";

export default function PicareLogo({ src, alt }: { src: string; alt: string }) {
  const [artwork, setArtwork] = useState<{ src: string; variant: string }>();
  const variant = artwork?.src === src ? artwork.variant : "";
  return (
    <span className={`picare-logo${variant ? ` picare-logo--${variant}` : ""}`}>
      <img src={src} alt={alt} onLoad={({ currentTarget: image }) => {
        // Supplied Picare artwork includes large margins around the visible mark.
        const variant = image.naturalWidth === 1254 && image.naturalHeight === 1254 ? "dark"
          : image.naturalWidth === 1491 && image.naturalHeight === 1055 ? "green" : "";
        setArtwork({ src, variant });
      }} />
    </span>
  );
}
