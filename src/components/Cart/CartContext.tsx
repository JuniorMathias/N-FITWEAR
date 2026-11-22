import { createContext, useContext, useEffect, useMemo, useState } from "react";

import type { Product, ProductColor } from "../../types/product";
import type { CartItem } from "../../types/cart";

interface CartContextType {
  items: CartItem[];

  totalItems: number;

  addItem: (
    product: Product,
    color: ProductColor,
    size: string | null,
    price: number,
  ) => void;

  removeItem: (
    productId: string,
    color: ProductColor,
    size: string,
  ) => void;

  increaseQuantity: (
    productId: string,
    color: ProductColor,
    size: string,
  ) => void;

  decreaseQuantity: (
    productId: string,
    color: ProductColor,
    size: string,
  ) => void;

  clearCart: () => void;
}

const CartContext = createContext<CartContextType>({} as CartContextType);

const STORAGE_KEY = "nfitwear-cart";

export function CartProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  // Carregar carrinho salvo
  const [items, setItems] = useState<CartItem[]>(() => {
    if (typeof window === "undefined") return [];

    try {
      const stored = localStorage.getItem(STORAGE_KEY);

      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Salvar carrinho
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (
    product: Product,
    color: ProductColor,
    size: string | null,
    price: number,
  ) => {
    setItems((prev) => {
      const existing = prev.find(
        (item) =>
          item.product.id === product.id &&
          item.color === color &&
          item.size === size,
      );

      // Produto já existe no carrinho
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id &&
          item.color === color &&
          item.size === size
            ? {
                ...item,
                quantity: item.quantity + 1,
              }
            : item,
        );
      }

      // Novo produto
      return [
        ...prev,
        {
          product,
          color,
          size,
          price,
          quantity: 1,
        },
      ];
    });
  };

  const increaseQuantity = (
    productId: string,
    color: ProductColor,
    size: string,
  ) => {
    setItems((prev) =>
      prev.map((item) =>
        item.product.id === productId &&
        item.color === color &&
        item.size === size
          ? {
              ...item,
              quantity: item.quantity + 1,
            }
          : item,
      ),
    );
  };

  const decreaseQuantity = (
    productId: string,
    color: ProductColor,
    size: string,
  ) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.product.id === productId &&
          item.color === color &&
          item.size === size
            ? {
                ...item,
                quantity: item.quantity - 1,
              }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const removeItem = (
    productId: string,
    color: ProductColor,
    size: string,
  ) => {
    setItems((prev) =>
      prev.filter(
        (item) =>
          !(
            item.product.id === productId &&
            item.color === color &&
            item.size === size
          ),
      ),
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalItems = useMemo(
    () => items.reduce((acc, item) => acc + item.quantity, 0),
    [items],
  );

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        addItem,
        removeItem,
        increaseQuantity,
        decreaseQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }

  return context;
}