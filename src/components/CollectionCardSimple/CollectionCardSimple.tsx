import { useState } from "react";
import type { Product, ProductColor } from "../../types/product";
import { useNavigate } from "react-router-dom";
import { getProductImage } from "../../utils/getProductImage";
import { formatPrice } from "../../utils/formatPrice";


interface Props {
  product: Product;
  color: ProductColor;
  imageIndex?: number;
}

export function CollectionCardSimple({
  product,
  color,
  imageIndex = 0,
}: Props) {
  const image = getProductImage( product, color, imageIndex );

  const [selectedColor, setSelectedColor] =
      useState<ProductColor>(color);
  const navigate = useNavigate();

  return (
    <div className="group">
      <div 
        onClick={() =>
          navigate(
            `/produto/${product.slug}?color=${selectedColor}`
          )
        }
        className="aspect-[3/4] overflow-hidden rounded-lg mb-4 bg-tertiary">
        <img
          src={image}
          alt={product.name}
          className="
            w-full h-full object-cover
            transition-transform duration-500
            group-hover:scale-110 cursor-pointer
          "
        />
      </div>

      <h3 className="text-sm uppercase tracking-widest text-primary mt-4">
        {product.name}
      </h3>

      <h3 className="text-sm uppercase tracking-widest text-primary">
        {formatPrice(product.price)}
      </h3>
    </div>
  );
}