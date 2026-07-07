import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";


import type { Product, ProductColor } from "../../types/product";
import type { CartItem } from "../../types/cart";

interface CartContextType {
  items: CartItem[];

  totalItems: number;

  addItem: (
    product: Product,
    color: ProductColor,
    size: string
  ) => void;

  removeItem: (
    productId: number,
    color: ProductColor,
    size: string
  ) => void;

  increaseQuantity: (
    productId: number,
    color: ProductColor,
    size: string
  ) => void;

  decreaseQuantity: (
    productId: number,
    color: ProductColor,
    size: string
  ) => void;

  clearCart: () => void;
}

const CartContext =
  createContext<CartContextType>(
    {} as CartContextType
  );

const STORAGE_KEY = "nfitwear-cart";

export function CartProvider({
  children,
}: {
  children: React.ReactNode;
}) {
 
    // carregar carrinho salvo
  const [items, setItems] = useState<CartItem[]>(() => {
    if (typeof window === "undefined") return [];

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // salvar carrinho
  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(items)
    );
  }, [items]);

  const addItem = (
    product: Product,
    color: ProductColor,
    size: string
  ) => {
    setItems((prev) => {
      const existing = prev.find(
        (item) =>
          item.product.id === product.id &&
          item.color === color &&
          item.size === size
      );

      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id &&
          item.color === color &&
          item.size === size
            ? {
                ...item,
                quantity:
                  item.quantity + 1,
              }
            : item
        );
      }

      return [
        ...prev,
        {
          product,
          color,
          size,
          quantity: 1,
        },
      ];
    });
  };

  const increaseQuantity = (
    productId: number,
    color: ProductColor,
    size: string
  ) => {
    setItems((prev) =>
      prev.map((item) =>
        item.product.id === productId &&
        item.color === color &&
        item.size === size
          ? {
              ...item,
              quantity:
                item.quantity + 1,
            }
          : item
      )
    );
  };

  const decreaseQuantity = (
    productId: number,
    color: ProductColor,
    size: string
  ) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.product.id === productId &&
          item.color === color &&
          item.size === size
            ? {
                ...item,
                quantity:
                  item.quantity - 1,
              }
            : item
        )
        .filter(
          (item) => item.quantity > 0
        )
    );
  };

  const removeItem = (
    productId: number,
    color: ProductColor,
    size: string
  ) => {
    setItems((prev) =>
      prev.filter(
        (item) =>
          !(
            item.product.id ===
              productId &&
            item.color === color &&
            item.size === size
          )
      )
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalItems = useMemo(
    () =>
      items.reduce(
        (acc, item) =>
          acc + item.quantity,
        0
      ),
    [items]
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