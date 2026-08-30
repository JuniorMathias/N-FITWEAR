// hooks/useDiscounts.ts
import { useEffect, useState } from "react";
import type { DiscountTier } from "../types/discount";
import { getDiscounts } from "../services/discountService";

export function useDiscounts() {
  const [tiers, setTiers] = useState<DiscountTier[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDiscounts()
      .then(setTiers)
      .finally(() => setLoading(false));
  }, []);

  return { tiers, loading };
}