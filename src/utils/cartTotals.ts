import type { Coupon } from "../types/coupon";
import type { DiscountTier } from "../types/discount";
import { getProgressiveDiscount } from "./progressiveDiscount";

export function getCartSummary(
  items: any[],
  tiers: DiscountTier[],
  coupon?: Coupon | null,
) {
  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);

  // Desconto progressivo (atacado)
  const progressiveRate = getProgressiveDiscount(totalItems, tiers);

  /*
   * Quando existe desconto progressivo:
   * usamos o preço ORIGINAL do produto.
   *
   * Quando não existe:
   * usamos item.price, que já contém o desconto
   * individual do produto, caso exista.
   */
  const subtotal = items.reduce((acc, item) => {
    const price = progressiveRate > 0 ? item.product.price : item.price;
    return acc + price * item.quantity;
  }, 0);

  // Cupom só é considerado se o desconto progressivo NÃO bateu.
  // Se bateu o tier, o cupom é ignorado — não empilha com o atacado.
  const couponApplied = progressiveRate === 0 && !!coupon?.percent;
  const couponRate = couponApplied ? Number(coupon!.percent) / 100 : 0;

  const discountRate = progressiveRate + couponRate;

  const discountValue = subtotal * discountRate;
  const total = subtotal - discountValue;

  return {
    totalItems,
    subtotal,
    progressiveRate,
    couponRate,
    couponApplied,
    discountRate,
    discountValue,
    total,
  };
}