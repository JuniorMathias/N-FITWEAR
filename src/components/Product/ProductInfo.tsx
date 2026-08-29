import { useState } from "react";
import type { Product, ProductColor } from "../../types/product";

import { ColorSelector } from "../ui/Button/ColorSelector";
import { DiscountInfo } from "../ui/DiscountInfo/DiscountInfo";
import { SizeSelector } from "../ui/Button/SizeSelector";
import { useCart } from "../../components/Cart/CartContext";
import { useToast } from "../ui/Toast/ToastContext";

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
  const [selectedSize, setSelectedSize] = useState<string | null>(
    product.sizes[0] ?? null,
  );

  const { addItem } = useCart();
  const { addToast } = useToast();

  return (
    <div>
      <h1 className="text-4xl font-display mb-4">{product.name}</h1>

      <p className="text-2xl mb-8">R${product.price.toFixed(2)}</p>

      <DiscountInfo />

      {/* CORES */}
      <div className="mb-8">
        <h3 className="uppercase text-sm mb-3">Cor</h3>

        <ColorSelector
          colors={product.colors}
          selectedColor={selectedColor}
          onSelect={setSelectedColor}
        />
      </div>

      {/* TAMANHOS */}
      <SizeSelector
        sizes={product.sizes}
        selectedSize={selectedSize}
        onSelect={setSelectedSize}
      />

      <button
        onClick={() => {
          if (!selectedSize) {
            addToast("Selecione um tamanho", "error");
            return;
          }

          addItem(product, selectedColor, selectedSize);

          addToast("Produto adicionado ao carrinho 🛒", "success");
        }}
        className="w-full bg-primary text-white py-4 rounded-lg cursor-pointer"
      >
        Adicionar ao carrinho
      </button>
    </div>
  );
}
