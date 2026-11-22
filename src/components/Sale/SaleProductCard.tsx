import type { Product } from "../../types/product";
import { getProductPrices, formatPrice } from "../../utils/formatPrice";
import { getProductImage } from "../../utils/getProductImage";
import { useNavigate } from "react-router-dom";

interface SaleProductCardProps {
  product: Product;
  selectedColor?: string;
  showDiscount?: boolean;
}

export function SaleProductCard({
  product,
  selectedColor,
  showDiscount = true,
}: SaleProductCardProps) {
  const navigate = useNavigate();

  const image = getProductImage(product, selectedColor, 1);

  const { oldPrice, newPrice, discount } = getProductPrices(product);

  const hasDiscount = showDiscount && product.sale?.active && discount > 0;

  const isProgressive = product.sale?.progressive;

  return (
    <div className="group w-full max-w-[320px] mx-auto">
      <div className="overflow-hidden rounded-2xl bg-surface shadow-sm transition-all duration-300 hover:shadow-xl">
        <div className="relative aspect-[3/4] overflow-hidden">
          <img
            src={image}
            alt={product.name}
            onClick={() =>
              navigate(
                `/produto/${product.slug}?color=${selectedColor ?? product.colors?.[0]}`,
              )
            }
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110 cursor-pointer"
          />

          {hasDiscount && (
            <span className="absolute left-4 top-4 rounded-full bg-neutral px-4 py-2 text-[11px] font-semibold text-on-primary shadow-md">
              {discount}% OFF
            </span>
          )}
          {isProgressive && (
            <span className="absolute left-4 top-4 rounded-full bg-secondary py-2 text-[10px] font-semibold text-on-primary shadow-md">
              Desconto Progressivo
            </span>
          )}
        </div>

        <div className="p-5">
          <h3 className="font-display text-lg text-primary line-clamp-2 min-h-[3.5rem]">
            {product.name.toUpperCase()}
          </h3>

          <p className="mt-1 text-xs uppercase tracking-wider text-on-surface-variant">
            {product.category}
          </p>

          <div className="mt-4">
            <p
              className={`text-sm text-on-surface-variant line-through opacity-60 ${
                hasDiscount ? "" : "invisible"
              }`}
            >
              {formatPrice(oldPrice)}
            </p>

            <p className="font-display text-2xl text-primary">
              {formatPrice(newPrice)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
