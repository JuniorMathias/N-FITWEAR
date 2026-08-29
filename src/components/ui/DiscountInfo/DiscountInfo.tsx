import { useEffect, useState } from "react";
import type { DiscountTier } from "../../../types/discount";
import { getDiscounts } from "../../../services/discountService";

export function DiscountInfo() {
  const [discounts, setDiscounts] = useState<DiscountTier[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDiscounts()
      .then(setDiscounts)
      .finally(() => setLoading(false));
  }, []);

  if (loading || discounts.length === 0) {
    return null;
  }

  return (
    <div className="mb-4 rounded-lg">
      <h3 className="mb-3 text-sm uppercase font-semibold">
        Compre mais, pague menos!
      </h3>

      <div className="flex flex-col gap-2 text-sm">
        {discounts.map((item, index) => (
          <div
            key={item.id}
            className={`flex justify-between rounded px-2 py-1 
            ${
              index % 2 === 0
                ? "bg-secondary/20 text-gray-800"
                : "bg-tertiary text-white"
            }`}
          >
            <span>{item.percent} % OFF</span>
            <span>Comprando {item.qty}+ unidades</span>
          </div>
        ))}
      </div>
    </div>
  );
}