import type { Product } from "../types/product";

export function getAllSizes(products: Product[]): string[] {
  return [...new Set(products.flatMap((p) => p.sizes))];
} 