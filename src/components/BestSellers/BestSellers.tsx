import { Link } from "react-router-dom";
import { HiOutlineArrowRight } from "react-icons/hi2";
import { useProducts } from "../../hooks/useProducts";
import { getBestSellerItems } from "../../utils/bestSellers";
import { CollectionCardSimple } from "../CollectionCardSimple/CollectionCardSimple";
import { SectionTitle } from "../ui/SectionTitle/SectionTitle";

interface BestSellersProps {
  /** título personalizado (ex: na página de evento) */
  title?: string;
  /** texto pequeno acima do título */
  eyebrow?: string;
  /** quantidade máxima de cards */
  limit?: number;
}

export function BestSellers({ title, eyebrow, limit }: BestSellersProps = {}) {
  const { products, loading } = useProducts();

  const enrichedItems = getBestSellerItems(products).slice(0, limit);

  if (title && !loading && enrichedItems.length === 0) return null;

  return (
    <section className="py-10 overflow-hidden bg-tertiary/20">
      <div className="mx-auto px-8 md:px-16">
        {title ? (
          <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
            <div>
              {eyebrow && (
                <p className="mb-3 text-xs font-medium uppercase tracking-[3px] text-neutral">
                  {eyebrow}
                </p>
              )}
              <h2 className="font-display text-3xl italic md:text-4xl">{title}</h2>
              <div className="mt-3 h-1 w-24 bg-primary" />
            </div>
            <Link
              to="/shop"
              className="flex items-center gap-2 border-b border-primary pb-1 text-xs font-semibold uppercase tracking-[2px]"
            >
              Ver loja <HiOutlineArrowRight size={14} />
            </Link>
          </div>
        ) : (
          <div className="flex justify-between items-end mb-16">
            <SectionTitle title="BEST SELLERS" />
          </div>
        )}

        {loading ? (
          <p className="text-sm text-neutral-400">Carregando produtos...</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {enrichedItems.map((item) => (
              <CollectionCardSimple
                key={`${item.product.id}-${item.color}`}
                product={item.product}
                color={item.color}
                imageIndex={item.imageIndex}
                showLowStock
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
