// src/utils/orderProducts.ts
import type { Product } from "../types/product";

/**
 * Ordena os produtos conforme a lista de ids. Produtos que não estão na lista
 * (ex: cadastrados depois) vão para o fim, se `includeRest` for true.
 */
export function orderProducts(
  products: Product[],
  ids: string[] | null,
  includeRest = true
): Product[] {
  if (!ids) return products;

  const byId = new Map(products.map((p) => [p.id, p]));
  const ordered = ids
    .map((id) => byId.get(id))
    .filter((p): p is Product => Boolean(p));

  if (!includeRest) return ordered;

  const listed = new Set(ids);
  return [...ordered, ...products.filter((p) => !listed.has(p.id))];
}

function createdAtSeconds(product: Product): number {
  const value = (product as unknown as { createdAt?: { seconds?: number } })
    .createdAt;
  return value?.seconds ?? 0;
}

/** Os produtos cadastrados mais recentemente (usado quando o admin não escolheu). */
export function newestProducts(products: Product[], limit = 8): Product[] {
  return [...products]
    .sort((a, b) => createdAtSeconds(b) - createdAtSeconds(a))
    .slice(0, limit);
}
