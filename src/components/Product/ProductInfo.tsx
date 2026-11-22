import { useEffect, useState } from "react";
import type { Product, ProductColor } from "../../types/product";

import { ColorSelector } from "../ui/Button/ColorSelector";
import { DiscountInfo } from "../ui/DiscountInfo/DiscountInfo";
import { SizeSelector } from "../ui/Button/SizeSelector";
import { useCart } from "../../components/Cart/CartContext";
import { useToast } from "../ui/Toast/ToastContext";

import {
  getProductPrices,
  formatPrice,
} from "../../utils/formatPrice";

interface Props {
  product: Product;
  selectedColor: ProductColor;
  setSelectedColor: (color: ProductColor) => void;
}

export function ProductInfo({
  product,
  selectedColor,
  setSelectedColor,
}: Props) {
  const { addItem } = useCart();
  const { addToast } = useToast();

  const { oldPrice, newPrice, discount } =
    getProductPrices(product);

  const hasDiscount =
    product.sale?.active && discount > 0;

  /*
   * Estoque da cor atualmente selecionada
   */
  const selectedColorStock =
    product.stock?.[selectedColor] ?? {};

  /*
   * Apenas tamanhos com estoque
   */
  const availableSizes = product.sizes.filter(
    (size) => (selectedColorStock[size] ?? 0) > 0,
  );

  const [selectedSize, setSelectedSize] = useState<
    string | null
  >(availableSizes[0] ?? null);

  /*
   * Quando trocar de cor:
   * seleciona automaticamente o primeiro tamanho
   * disponível daquela cor.
   */
  useEffect(() => {
    const firstAvailableSize = product.sizes.find(
      (size) => (product.stock?.[selectedColor]?.[size] ?? 0) > 0,
    );

    setSelectedSize(firstAvailableSize ?? null);
  }, [selectedColor, product]);

  return (
    <div>
      <h1 className="text-4xl font-display mb-4">
        {product.name}
      </h1>

      {/* PREÇOS */}
      <div>
        <p className="text-2xl">
          {formatPrice(newPrice)}
        </p>

        {hasDiscount && (
          <p className="text-sm text-on-surface-variant line-through opacity-60">
            {formatPrice(oldPrice)}
          </p>
        )}

        {hasDiscount && (
          <p className="text-sm text-secondary font-semibold mt-1">
            {discount}% OFF
          </p>
        )}
      </div>

      <DiscountInfo />

      {/* CORES */}
      <div className="mb-8">
        <h3 className="uppercase text-sm mb-3">
          Cor
        </h3>

        <ColorSelector
          colors={product.colors}
          selectedColor={selectedColor}
          onSelect={setSelectedColor}
          stock={product.stock}
        />
      </div>

      {/* TAMANHOS */}
      <SizeSelector
        sizes={product.sizes}
        selectedSize={selectedSize}
        onSelect={setSelectedSize}
        stock={selectedColorStock}
      />

      {/* BOTÃO */}
      <button
        onClick={() => {
          if (!selectedSize) {
            addToast(
              "Selecione um tamanho",
              "error",
            );
            return;
          }

          addItem(
            product,
            selectedColor,
            selectedSize,
            newPrice,
          );

          addToast(
            "Produto adicionado ao carrinho 🛒",
            "success",
          );
        }}
        className="w-full bg-primary text-white py-4 rounded-lg cursor-pointer"
      >
        Adicionar ao carrinho
      </button>
    </div>
  );
}