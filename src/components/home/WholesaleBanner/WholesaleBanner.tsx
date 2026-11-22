import { useEffect, useState } from "react";

import { FadeUp } from "../../ui/FadeUp/FadeUp";
import { DiscountCard } from "./DiscountCard";

import type { DiscountTier } from "../../../types/discount";
import { getDiscounts } from "../../../services/discountService";

export function WholesaleBanner() {
  const [discounts, setDiscounts] = useState<DiscountTier[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDiscounts()
      .then(setDiscounts)
      .catch((error) => {
        console.error("Erro ao buscar descontos:", error);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading || discounts.length === 0) {
    return null;
  }

  return (
    <section className="border-b border-tertiary bg-tertiary/20 py-8 md:py-14">
      <FadeUp delay={200}>
        <div className="mx-auto max-w-7xl px-6">
          <div
            className="
              flex flex-col items-center gap-8
              lg:flex-row lg:justify-between
            "
          >
            <h2 className="font-display text-center text-3xl md:text-4xl lg:text-5xl">
              PROGRAMA DE ATACADO
            </h2>

            <div className="flex items-center gap-6 sm:gap-10">
              {discounts.map((item, index) => (
                <div
                  key={item.id}
                  className="flex items-center gap-6 sm:gap-10"
                >
                  <DiscountCard
                    percentage={`${item.percent}% OFF`}
                    quantity={`${item.qty}+ PEÇAS`}
                  />

                  {index < discounts.length - 1 && (
                    <div className="h-10 w-px bg-tertiary" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </FadeUp>
    </section>
  );
}