import { useProducts } from "../../hooks/useProducts";
import { CollectionCardSimple } from "../CollectionCardSimple/CollectionCardSimple";
import { SectionTitle } from "../ui/SectionTitle/SectionTitle";

export function BestSellers() {
  const { products, loading } = useProducts();

  const enrichedItems = products.flatMap((product) =>
    (product.bestSellerConfig ?? []).map((config) => ({
      product,
      color: config.color,
      imageIndex: config.imageIndex,
    }))
  );

  return (
    <section className="py-10 overflow-hidden">
      <div className="mx-auto px-8 md:px-16">
        <div className="flex justify-between items-end mb-16">
          <SectionTitle title="Mais Vendidos" />
        </div>

        {loading ? (
          <p className="text-sm text-neutral-400">Carregando produtos...</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {enrichedItems.map((item, index) => (
              <CollectionCardSimple
                key={index}
                product={item.product}
                color={item.color}
                imageIndex={item.imageIndex}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}