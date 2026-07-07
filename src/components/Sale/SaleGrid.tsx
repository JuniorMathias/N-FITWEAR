import { products } from "../../data/products";
import { SaleProductCard } from "./SaleProductCard";

export function SaleGrid() {
  const saleProducts = products.slice(0, 3);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
      {saleProducts.map((product) => (
        <SaleProductCard
          key={product.slug}
          product={product}
          showDiscount={true}
          selectedColor={ product.colors[3]}
        />
      ))}
    </div>
  );
}