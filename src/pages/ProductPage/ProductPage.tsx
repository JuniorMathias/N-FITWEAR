import { useParams, useSearchParams } from "react-router-dom";
import { useState } from "react";

import { getProductBySlug } from "../../data/products";
import type { ProductColor } from "../../types/product";

import { ProductGallery } from "../../components/Product/ProductGallery";
import { ProductInfo } from "../../components/Product/ProductInfo";

export function ProductPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();

  const product = getProductBySlug(slug || "");

  if (!product) {
    return <div>Produto não encontrado</div>;
  }

  // 🔥 pega cor da URL
  const urlColor = searchParams.get("color") as ProductColor | null;

  const initialColor =
    urlColor && product.colors.includes(urlColor)
      ? urlColor
      : product.colors[0];

  const [selectedColor, setSelectedColor] =
    useState<ProductColor>(initialColor);

  return (
    <section className="max-w-7xl mx-auto px-6 py-25">
      <div className="grid lg:grid-cols-2 gap-10">

        <ProductGallery
          product={product}
          selectedColor={selectedColor}
        />

        <ProductInfo
          product={product}
          selectedColor={selectedColor}
          setSelectedColor={setSelectedColor}
        />

      </div>
    </section>
  );
}