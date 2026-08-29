import { useEffect, useState } from "react";
import { subscribeToProducts } from "../services/productsQuery";
import type { Product } from "../types/product";

interface UseProductsResult {
  products: Product[];
  loading: boolean;
  error: string | null;
}

/**
 * Substitui o `import { products } from "../../data/products"`.
 * Atualiza automaticamente sempre que algo mudar no Firestore.
 */
export function useProducts(): UseProductsResult {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToProducts((data) => {
      setProducts(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return { products, loading, error };
}
