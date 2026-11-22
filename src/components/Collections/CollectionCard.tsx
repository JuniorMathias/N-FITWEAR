import { useState } from "react";
import { useNavigate } from "react-router-dom";

import type {
  Product,
  ProductColor,
} from "../../types/product";

import { ColorSelector } from "../ui/Button/ColorSelector";

export function CollectionCard({
  product,
}: {
  product: Product;
}) {
  const navigate = useNavigate();

  const initialColor = product.colors.includes("brown")
    ? "brown"
    : product.colors[0];

  const [selectedColor, setSelectedColor] =
    useState<ProductColor>(initialColor);

  const selectedGallery = product.gallery.find(
    (g) => g.color === selectedColor
  );

  const mainImage = selectedGallery?.images?.[0];
  const hoverImage = selectedGallery?.images?.[1] ?? mainImage;

  return (
    <div className="flex-none w-[260px] md:w-[280px] group">

      {/* IMAGEM CLICK NAVIGATE COM COR */}
      <div
        onClick={() =>
          navigate(
            `/produto/${product.slug}?color=${selectedColor}`
          )
        }
        className="relative aspect-[3/4] overflow-hidden rounded-lg mb-6 cursor-pointer"
      >
        <img
          src={mainImage}
          className="w-full h-full object-cover transition-opacity duration-100 group-hover:opacity-0"
        />

        <img
          src={hoverImage}
          className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        />
      </div>

      <h3 className="text-sm uppercase tracking-widest text-primary">
        {product.name}
      </h3>

      <ColorSelector
        colors={product.colors}
        selectedColor={selectedColor}
        onSelect={setSelectedColor}
        stock={product.stock}
      />
    </div>
  );
}