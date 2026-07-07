import type { Product } from "../types/product";

export function formatPrice(value: number) {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

// Calcula preços com desconto
export function getProductPrices(product: Product) {
  const oldPrice = product.price;
  const discount = product.sale.percentage;

  const newPrice = product.sale.active
    ? oldPrice * (1 - discount / 100)
    : oldPrice;

  return {
    oldPrice,
    discount,
    newPrice,
  };
}
