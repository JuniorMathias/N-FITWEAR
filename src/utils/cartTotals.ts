import type { DiscountTier } from "../types/discount";
import { getProgressiveDiscount } from "./progressiveDiscount";

export function getCartSummary(items: any[], tiers: DiscountTier[]) {
  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);

  const subtotal = items.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0
  );

  const discountRate = getProgressiveDiscount(totalItems, tiers);
  const discountValue = subtotal * discountRate;
  const total = subtotal - discountValue;

  return { totalItems, subtotal, discountRate, discountValue, total };
}