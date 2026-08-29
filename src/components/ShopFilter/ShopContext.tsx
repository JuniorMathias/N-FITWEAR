import { createContext, useContext, useEffect, useState } from "react";
import { useProducts } from "../../hooks/useProducts";
import type { Product, ProductColor } from "../../types/product";

interface ShopContextType {
  products: Product[];
  loading: boolean;

  category: string;
  setCategory: (category: string) => void;

  size: string | null;
  setSize: (size: string | null) => void;

  color: ProductColor | "all";
  setColor: (color: ProductColor | "all") => void;

  maxPrice: number;
  setMaxPrice: (value: number) => void;

  lowestPrice: number;
  highestPrice: number;
}

const ShopContext = createContext<ShopContextType>(
  {} as ShopContextType
);

export function ShopProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { products, loading } = useProducts();

  const lowestPrice =
    products.length > 0
      ? Math.min(...products.map((p) => p.price))
      : 0;
  const highestPrice =
    products.length > 0
      ? Math.max(...products.map((p) => p.price))
      : 0;

  const [category, setCategory] = useState("all");
  const [size, setSize] = useState<string | null>(null);
  const [color, setColor] = useState<ProductColor | "all">("all");

  const [maxPrice, setMaxPrice] = useState(highestPrice);

  useEffect(() => {
    if (highestPrice > 0) setMaxPrice(highestPrice);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [highestPrice]);

  return (
    <ShopContext.Provider
      value={{
        products,
        loading,

        category,
        setCategory,

        size,
        setSize,

        color,
        setColor,

        maxPrice,
        setMaxPrice,

        lowestPrice,
        highestPrice,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
}

export function useShop() {
  return useContext(ShopContext);
}