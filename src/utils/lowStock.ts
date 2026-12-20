// src/utils/lowStock.ts
import type { Product, ProductColor } from "../types/product";

const SIZE_ORDER = ["PP", "P", "M", "G", "GG", "XG", "XGG", "U", "ÚNICO"];

function sortSizes(sizes: string[]): string[] {
  return [...sizes].sort((a, b) => {
    const ia = SIZE_ORDER.indexOf(a.toUpperCase());
    const ib = SIZE_ORDER.indexOf(b.toUpperCase());
    if (ia === -1 && ib === -1) return a.localeCompare(b, "pt-BR", { numeric: true });
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });
}

/** "P", "P e M", "P, M e G" */
export function joinSizes(sizes: string[]): string {
  if (sizes.length <= 1) return sizes.join("");
  return `${sizes.slice(0, -1).join(", ")} e ${sizes[sizes.length - 1]}`;
}

export interface LowStockInfo {
  /** tamanhos com só 1 unidade, em ordem (PP, P, M, G...) */
  sizes: string[];
  /** a cor inteira tem uma única peça no estoque */
  lastPiece: boolean;
}

/**
 * Tamanhos que estão na última unidade para a cor informada.
 * Retorna null quando nenhum tamanho está na última unidade.
 */
export function getLowStock(
  product: Product,
  color: ProductColor
): LowStockInfo | null {
  const bySize = product.stock?.[color];
  if (!bySize) return null;

  const available = Object.entries(bySize).filter(([, qty]) => Number(qty) > 0);
  const lastSizes = available
    .filter(([, qty]) => Number(qty) === 1)
    .map(([size]) => size);

  if (lastSizes.length === 0) return null;

  const total = available.reduce((sum, [, qty]) => sum + Number(qty), 0);

  return { sizes: sortSizes(lastSizes), lastPiece: total === 1 };
}
