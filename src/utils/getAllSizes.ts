import { products } from "../data/products";

export function getAllSizes(): string[] {
  return [...new Set(products.flatMap((p) => p.sizes))];
}