import { useProducts } from "../../hooks/useProducts";
import { useHomeLayout } from "../../hooks/useHomeLayout";
import { orderProducts } from "../../utils/orderProducts";
import { CollectionCard } from "./CollectionCard";
import { ProductRail } from "../ui/ProductRail/ProductRail";

/** A ordem é definida no painel: /admin/organizar */
export function Collections() {
  const { products, loading } = useProducts();
  const { layout, loading: layoutLoading } = useHomeLayout();

  // Ordem definida pelo admin; produtos novos entram no fim
  const items = orderProducts(products, layout?.collectionsOrder ?? null);

  return (
    <ProductRail
      title="Nossas Coleções"
      products={items}
      loading={loading || layoutLoading}
      renderCard={(product) => <CollectionCard product={product} />}
    />
  );
}
