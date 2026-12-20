// src/components/Admin/HomeOrganizer.tsx
import { useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  HiOutlineArrowTopRightOnSquare,
  HiOutlineSparkles,
  HiOutlineSquares2X2,
} from "react-icons/hi2";
import { useProducts } from "../../hooks/useProducts";
import { useHomeLayout } from "../../hooks/useHomeLayout";
import { saveHomeLayout } from "../../services/homeLayoutService";
import { newestProducts, orderProducts } from "../../utils/orderProducts";
import { useToast } from "../ui/Toast/ToastContext";
import { SortableProductGrid } from "./SortableProductGrid";
import type { Product } from "../../types/product";
import type { HomeLayout } from "../../types/homeLayout";

interface OrganizerSectionProps {
  icon: ReactNode;
  title: string;
  description: string;
  /** ordem atual que está no site */
  savedIds: string[];
  badge?: string;
  productsById: Map<string, Product>;
  allProducts: Product[];
  allowAddRemove?: boolean;
  onSave: (ids: string[]) => Promise<void>;
}

function OrganizerSection({
  icon,
  title,
  description,
  savedIds,
  badge,
  productsById,
  allProducts,
  allowAddRemove,
  onSave,
}: OrganizerSectionProps) {
  // null = sem alterações: mostra exatamente o que está salvo no site
  const [edited, setEdited] = useState<string[] | null>(null);
  const [saving, setSaving] = useState(false);
  const { addToast } = useToast();

  const draft = edited ?? savedIds;
  const dirty = edited !== null;

  function change(ids: string[]) {
    setEdited(ids);
  }

  async function save() {
    setSaving(true);
    try {
      await onSave(draft);
      setEdited(null);
      addToast(`${title}: ordem salva!`, "success");
    } catch (error) {
      console.error(error);
      addToast("Erro ao salvar a ordem.", "error");
    } finally {
      setSaving(false);
    }
  }

  const available = allProducts.filter((p) => !draft.includes(p.id));

  return (
    <section className="rounded-2xl border border-tertiary bg-white/70 p-5 shadow-sm md:p-6">
      <header className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-secondary">
            {icon}
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-2xl italic">{title}</h2>
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs text-neutral">
                {draft.length} produto{draft.length === 1 ? "" : "s"}
              </span>
              {badge && !dirty && (
                <span className="rounded-full bg-tertiary/50 px-2.5 py-0.5 text-xs">
                  {badge}
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-neutral">{description}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {allowAddRemove && available.length > 0 && (
            <select
              aria-label={`Adicionar produto em ${title}`}
              value=""
              onChange={(e) => {
                if (e.target.value) change([...draft, e.target.value]);
              }}
              className="h-10 cursor-pointer rounded-lg border border-tertiary bg-white px-3 text-sm"
            >
              <option value="">+ Adicionar produto</option>
              {available.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          )}

          {dirty && (
            <button
              type="button"
              onClick={() => setEdited(null)}
              className="h-10 cursor-pointer rounded-lg border border-tertiary px-4 text-sm transition hover:border-primary"
            >
              Desfazer
            </button>
          )}

          <button
            type="button"
            onClick={save}
            disabled={!dirty || saving}
            className="h-10 cursor-pointer rounded-lg bg-primary px-4 text-sm font-medium text-secondary transition hover:bg-primary/85 disabled:cursor-default disabled:opacity-40"
          >
            {saving ? "Salvando..." : dirty ? "Salvar ordem" : "Salvo"}
          </button>
        </div>
      </header>

      <SortableProductGrid
        ids={draft}
        productsById={productsById}
        onChange={change}
        removable={allowAddRemove}
      />
    </section>
  );
}

export default function HomeOrganizer() {
  const { products, loading } = useProducts();
  const { layout, loading: layoutLoading } = useHomeLayout();

  const productsById = useMemo(
    () => new Map(products.map((p) => [p.id, p] as const)),
    [products]
  );

  if (loading || layoutLoading || !layout) {
    return <p className="p-4 text-sm text-neutral">Carregando...</p>;
  }

  const current: HomeLayout = layout;
  const novidadesAuto = current.novidades == null;

  const novidadesIds = (
    novidadesAuto
      ? newestProducts(products)
      : orderProducts(products, current.novidades, false)
  ).map((p) => p.id);

  const collectionsIds = orderProducts(products, current.collectionsOrder).map(
    (p) => p.id
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">Organizar home</h1>
          <p className="mt-1 text-sm text-neutral">
            Arraste os produtos para escolher a ordem. Só muda no site depois
            de clicar em “Salvar ordem”.
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-lg border border-tertiary px-4 py-2 text-sm transition hover:border-primary"
        >
          <HiOutlineArrowTopRightOnSquare size={16} />
          Ver home
        </Link>
      </div>

      <OrganizerSection
        icon={<HiOutlineSparkles size={20} />}
        title="Novidades"
        description="Faixa logo acima dos Best Sellers. Escolha quais produtos entram e a ordem."
        badge={novidadesAuto ? "Automático: os mais recentes" : undefined}
        savedIds={novidadesIds}
        productsById={productsById}
        allProducts={products}
        allowAddRemove
        onSave={(ids) => saveHomeLayout({ novidades: ids })}
      />

      <OrganizerSection
        icon={<HiOutlineSquares2X2 size={20} />}
        title="Nossas Coleções"
        description="Todos os produtos da loja, na ordem em que aparecem no fim da home. Produtos novos entram no fim."
        savedIds={collectionsIds}
        productsById={productsById}
        allProducts={products}
        onSave={(ids) => saveHomeLayout({ collectionsOrder: ids })}
      />
    </div>
  );
}
