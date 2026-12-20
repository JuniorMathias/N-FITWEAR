// src/components/ui/ProductRail/ProductRail.tsx
import { useEffect, useRef, useState, type ReactNode } from "react";
import { HiOutlineArrowLeft, HiOutlineArrowRight } from "react-icons/hi2";
import type { Product } from "../../../types/product";
import { SectionTitle } from "../SectionTitle/SectionTitle";

interface ProductRailProps {
  title: string;
  /** produtos na ordem em que aparecem no site */
  products: Product[];
  loading?: boolean;
  renderCard: (product: Product) => ReactNode;
  className?: string;
}

const arrowClass =
  "w-11 h-11 flex items-center justify-center border border-primary rounded-full hover:bg-primary hover:text-white transition-all cursor-pointer disabled:opacity-30 disabled:cursor-default disabled:hover:bg-transparent disabled:hover:text-primary";

/** Faixa horizontal de produtos com setas (Novidades, Nossas Coleções). */
export function ProductRail({
  title,
  products,
  loading,
  renderCard,
  className = "",
}: ProductRailProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  // Liga/desliga as setas conforme a posição da rolagem
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      setCanPrev(el.scrollLeft > 4);
      setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    };

    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [products.length, loading]);

  function scrollByCards(direction: -1 | 1) {
    const el = containerRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-rail-item]");
    const step = card ? card.offsetWidth + 32 : 320; // largura + gap
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  }

  // Seção vazia não aparece no site
  if (!loading && products.length === 0) return null;

  return (
    <section className={`py-10 overflow-hidden ${className}`}>
      <div className="mx-auto px-8 md:px-16">
        <div className="flex justify-between items-end gap-4 mb-16">
          <SectionTitle title={title} />

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => scrollByCards(-1)}
              disabled={!canPrev}
              aria-label={`${title}: anterior`}
              className={arrowClass}
            >
              <HiOutlineArrowLeft size={22} />
            </button>

            <button
              type="button"
              onClick={() => scrollByCards(1)}
              disabled={!canNext}
              aria-label={`${title}: próximo`}
              className={arrowClass}
            >
              <HiOutlineArrowRight size={22} />
            </button>
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-neutral-400">Carregando produtos...</p>
        ) : (
          <div
            ref={containerRef}
            className="flex gap-8 overflow-x-auto scroll-smooth no-scrollbar"
          >
            {products.map((product) => (
              <div
                key={product.id}
                data-rail-item
                className="flex-none w-[260px] md:w-[280px]"
              >
                {renderCard(product)}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
