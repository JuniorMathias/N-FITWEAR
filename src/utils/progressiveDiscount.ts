import type { DiscountTier } from "../types/discount";

export function getProgressiveDiscount(
  totalItems: number,
  tiers: DiscountTier[] = []   // fallback pra não quebrar
) {
  const applicable = tiers
    .filter((tier) => totalItems >= Number(tier.qty))
    .sort((a, b) => Number(b.qty) - Number(a.qty))[0];

  return applicable ? Number(applicable.percent) / 100 : 0;
}