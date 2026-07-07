import { FadeUp } from "../../ui/FadeUp/FadeUp";
import { DiscountCard } from "./DiscountCard";

export function WholesaleBanner() {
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
              <DiscountCard
                percentage="30% OFF"
                quantity="6+ PEÇAS"
              />

              <div className="h-10 w-px bg-tertiary" />

              <DiscountCard
                percentage="40% OFF"
                quantity="10+ PEÇAS"
              />
            </div>
          </div>
        </div>
      </FadeUp>
    </section>
  );
}