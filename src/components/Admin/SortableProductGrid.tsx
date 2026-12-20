// src/components/Admin/SortableProductGrid.tsx
import { useRef, useState } from "react";
import {
  HiOutlineArrowLeft,
  HiOutlineArrowRight,
  HiOutlineBars3,
  HiOutlineXMark,
} from "react-icons/hi2";
import type { Product } from "../../types/product";
import { getProductImage } from "../../utils/getProductImage";
import { formatPrice, getProductPrices } from "../../utils/formatPrice";

interface SortableProductGridProps {
  ids: string[];
  productsById: Map<string, Product>;
  onChange: (ids: string[]) => void;
  /** mostra o botão de tirar o produto da lista */
  removable?: boolean;
}

/** Grade de produtos que o admin reordena arrastando (ou pelas setinhas). */
export function SortableProductGrid({
  ids,
  productsById,
  onChange,
  removable,
}: SortableProductGridProps) {
  const dragId = useRef<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);

  const items = ids
    .map((id) => productsById.get(id))
    .filter((p): p is Product => Boolean(p));

  function move(id: string, targetIndex: number) {
    const from = ids.indexOf(id);
    if (from === -1 || targetIndex < 0 || targetIndex >= ids.length) return;
    const next = [...ids];
    next.splice(from, 1);
    next.splice(targetIndex, 0, id);
    onChange(next);
  }

  function handleDragOver(e: React.DragEvent, overId: string) {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    const id = dragId.current;
    if (!id || id === overId) return;

    // Antes ou depois do card, conforme o lado em que o mouse está
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const after = e.clientX > rect.left + rect.width / 2;

    const without = ids.filter((x) => x !== id);
    const target = without.indexOf(overId) + (after ? 1 : 0);
    const next = [...without];
    next.splice(target, 0, id);
    if (next.join() !== ids.join()) onChange(next);
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-tertiary p-10 text-center text-sm text-neutral">
        Nenhum produto nesta seção ainda.
      </div>
    );
  }

  return (
    <ol className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
      {items.map((product, index) => {
        const { oldPrice, newPrice, discount } = getProductPrices(product);
        const hasDiscount = product.sale?.active && discount > 0;

        return (
          <li
            key={product.id}
            draggable
            onDragStart={(e) => {
              dragId.current = product.id;
              setDragging(product.id);
              e.dataTransfer.effectAllowed = "move";
              e.dataTransfer.setData("text/plain", product.id);
            }}
            onDragOver={(e) => handleDragOver(e, product.id)}
            onDrop={(e) => e.preventDefault()}
            onDragEnd={() => {
              dragId.current = null;
              setDragging(null);
            }}
            className={`group relative flex cursor-grab flex-col gap-2 rounded-xl border bg-white p-2 shadow-sm transition active:cursor-grabbing ${
              dragging === product.id
                ? "scale-[.97] border-primary opacity-40"
                : "border-tertiary hover:border-primary/40 hover:shadow-md"
            }`}
          >
            <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-tertiary/30">
              <img
                src={getProductImage(product, product.colors[0])}
                alt=""
                draggable={false}
                className="pointer-events-none h-full w-full select-none object-cover"
              />

              <span className="absolute left-2 top-2 flex h-7 min-w-7 items-center justify-center rounded-full bg-primary px-2 text-xs font-semibold text-secondary">
                {index + 1}
              </span>

              <span
                aria-hidden="true"
                className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-secondary/90 text-primary"
              >
                <HiOutlineBars3 size={16} />
              </span>

              {/* Ações (aparecem ao passar o mouse; sempre visíveis no toque) */}
              <div className="absolute inset-x-2 bottom-2 flex justify-between opacity-100 transition md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100">
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => move(product.id, index - 1)}
                    disabled={index === 0}
                    aria-label={`Mover ${product.name} para trás`}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-secondary text-primary shadow disabled:opacity-30"
                  >
                    <HiOutlineArrowLeft size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(product.id, index + 1)}
                    disabled={index === items.length - 1}
                    aria-label={`Mover ${product.name} para frente`}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-secondary text-primary shadow disabled:opacity-30"
                  >
                    <HiOutlineArrowRight size={14} />
                  </button>
                </div>
                {removable && (
                  <button
                    type="button"
                    onClick={() => onChange(ids.filter((x) => x !== product.id))}
                    aria-label={`Tirar ${product.name} da seção`}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-secondary text-red-600 shadow"
                  >
                    <HiOutlineXMark size={16} />
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-0.5 px-1 pb-1">
              <span className="truncate text-xs font-medium uppercase tracking-wider">
                {product.name}
              </span>
              <span className="text-xs text-neutral">
                {hasDiscount && (
                  <s className="mr-1.5">{formatPrice(oldPrice)}</s>
                )}
                {formatPrice(newPrice)}
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
