import { useShop } from "./ShopContext";
import { SaleProductCard } from "../Sale/SaleProductCard";

export function ShopProducts() {
  const { products, loading, category, size, maxPrice, color } = useShop();

  const filteredProducts = products.filter((product) => {
    const categoryMatch =
      category === "all" || product.category === category;

    const sizeMatch = !size || product.sizes.includes(size);

    const priceMatch = product.price <= maxPrice;

    const colorMatch =
      color === "all" || product.colors.includes(color);

    return categoryMatch && sizeMatch && priceMatch && colorMatch;
  });

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center py-20">
        <p className="text-sm opacity-70">Carregando produtos...</p>
      </div>
    );
  }

  return (
    <div className="flex-1">
      {filteredProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-lg font-medium">
            Nenhum produto encontrado
          </p>
          <span className="text-sm opacity-70 mt-2">
            Ajuste os filtros para continuar
          </span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {filteredProducts.map((product) => (
            <SaleProductCard
              key={product.slug}
              product={product}
              selectedColor={color === "all" ? product.colors[3] : color}
            />
          ))}
        </div>
      )}
    </div>
  );
}