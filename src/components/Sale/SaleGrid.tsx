import { useProducts } from "../../hooks/useProducts";
import { SaleProductCard } from "./SaleProductCard";

export function SaleGrid() {
  const { products, loading } = useProducts();

  const saleProducts = products.filter((p) => p.sale?.active);

  if (loading) {
    return <p className="text-sm opacity-70">Carregando produtos...</p>;
  }

  if (saleProducts.length === 0) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
      {saleProducts.map((product) => (
        <SaleProductCard
          key={product.slug}
          product={product}
          showDiscount={true}
          selectedColor={product.colors[3] ?? product.colors[0]}
        />
      ))}
    </div>
  );
}