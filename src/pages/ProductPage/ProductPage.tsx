import { useParams, useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";

import { getProductBySlug } from "../../services/productsQuery";
import type { Product, ProductColor } from "../../types/product";

import { ProductGallery } from "../../components/Product/ProductGallery";
import { ProductInfo } from "../../components/Product/ProductInfo";
import ProductTitleBlock from "../../components/Product/ProductTitleBlock";

export function ProductPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  const [selectedColor, setSelectedColor] =
    useState<ProductColor | null>(null);

  useEffect(() => {
    if (!slug) return;

    setLoading(true);

    getProductBySlug(slug).then((found) => {
      setProduct(found ?? null);

      if (found) {
        const urlColor = searchParams.get("color") as ProductColor | null;
        const initialColor =
          urlColor && found.colors.includes(urlColor)
            ? urlColor
            : found.colors[0];

        setSelectedColor(initialColor);
      }

      setLoading(false);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  if (loading) {
    return <div className="max-w-7xl mx-auto px-6 py-25">Carregando...</div>;
  }

  if (!product || !selectedColor) {
    return <div className="max-w-7xl mx-auto px-6 py-25">Produto não encontrado</div>;
  }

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
      <ProductTitleBlock product={product} />
    </section>
  );
}