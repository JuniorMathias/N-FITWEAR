import { useState } from "react";
import type { Product, ProductColor } from "../../types/product";
import { useNavigate } from "react-router-dom";
import { getProductImage } from "../../utils/getProductImage";
import { formatPrice, getProductPrices } from "../../utils/formatPrice";
import { LowStockBadge } from "../ui/LowStockBadge/LowStockBadge";

interface Props {
  product: Product;
  color: ProductColor;
  imageIndex?: number;
  /** mostra o selo "última peça" quando algum tamanho tem só 1 unidade */
  showLowStock?: boolean;
}

export function CollectionCardSimple({
  product,
  color,
  imageIndex = 0,
  showLowStock = false,
}: Props) {
  const image = getProductImage(product, color, imageIndex);

  const [selectedColor] = useState<ProductColor>(color);

  const navigate = useNavigate();

  const { oldPrice, newPrice, discount } = getProductPrices(product);

  const hasDiscount = product.sale?.active && discount > 0;

  return (
    <div className="group">
      <div
        onClick={() =>
          navigate(`/produto/${product.slug}?color=${selectedColor}`)
        }
        className="relative aspect-[3/4] overflow-hidden rounded-lg mb-4 bg-tertiary"
      >
        <img
          src={image}
          alt={product.name}
          className="
            w-full h-full object-cover
            transition-transform duration-500
            group-hover:scale-110 cursor-pointer
          "
        />

        {showLowStock && <LowStockBadge product={product} color={color} />}
      </div>

      <h3 className="text-sm uppercase tracking-widest text-primary mt-4">
        {product.name}
      </h3>

      {hasDiscount ? (
        <div className="flex items-center gap-2">
          {" "}
          <span className="text-sm uppercase tracking-widest text-primary/50 line-through">
            {" "}
            {formatPrice(oldPrice)}{" "}
          </span>{" "}
          <span className="text-sm uppercase tracking-widest text-primary">
            {" "}
            {formatPrice(newPrice)}{" "}
          </span>{" "}
        </div>
      ) : (
        <h3 className="text-sm uppercase tracking-widest text-primary">
          {" "}
          {formatPrice(newPrice)}{" "}
        </h3>
      )}
    </div>
  );
}
