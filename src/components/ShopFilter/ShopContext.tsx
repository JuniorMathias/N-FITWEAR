import { createContext, useContext, useState } from "react";
import { products } from "../../data/products";
import type { ProductColor } from "../../types/product";

interface ShopContextType {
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
  const lowestPrice = Math.min(...products.map((p) => p.price));
  const highestPrice = Math.max(...products.map((p) => p.price));

  const [category, setCategory] = useState("all");
  const [size, setSize] = useState<string | null>(null);
  const [color, setColor] = useState<ProductColor | "all">("all");

  const [maxPrice, setMaxPrice] = useState(highestPrice);

  return (
    <ShopContext.Provider
      value={{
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