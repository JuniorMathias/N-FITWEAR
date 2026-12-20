// src/utils/bestSellers.ts
import type { Product, ProductColor } from "../types/product";

export interface BestSellerItem {
  product: Product;
  color: ProductColor;
  imageIndex: number;
}

/** Produtos marcados como best seller no admin (um card por cor configurada) */
export function getBestSellerItems(products: Product[]): BestSellerItem[] {
  return products.flatMap((product) =>
    (product.bestSellerConfig ?? []).map((config) => ({
      product,
      color: config.color,
      imageIndex: config.imageIndex,
    }))
  );
}
