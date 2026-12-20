// src/components/Novidades/Novidades.tsx
import { useProducts } from "../../hooks/useProducts";
import { useHomeLayout } from "../../hooks/useHomeLayout";
import { newestProducts, orderProducts } from "../../utils/orderProducts";
import { CollectionCardSimple } from "../CollectionCardSimple/CollectionCardSimple";
import { ProductRail } from "../ui/ProductRail/ProductRail";

/** Ordem e produtos são definidos no painel: /admin/organizar */
export function Novidades() {
  const { products, loading } = useProducts();
  const { layout, loading: layoutLoading } = useHomeLayout();

  // Escolhidos pelo admin; se ele nunca escolheu, mostra os mais recentes
  const items =
    layout?.novidades != null
      ? orderProducts(products, layout.novidades, false)
      : newestProducts(products);

  return (
    <ProductRail
      title="Novidades"
      products={items}
      loading={loading || layoutLoading}
      renderCard={(product) => (
        <CollectionCardSimple product={product} color={product.colors[0]} />
      )}
    />
  );
}
