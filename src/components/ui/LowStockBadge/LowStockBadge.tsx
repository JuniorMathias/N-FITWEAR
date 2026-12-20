// src/components/ui/LowStockBadge/LowStockBadge.tsx
import type { Product, ProductColor } from "../../../types/product";
import { getLowStock, joinSizes } from "../../../utils/lowStock";

/**
 * Selo "última peça" no canto superior esquerdo da foto do produto.
 * Ex: "Última peça · Tam. M" ou "Últimas no P e M".
 */
export function LowStockBadge({
  product,
  color,
}: {
  product: Product;
  color: ProductColor;
}) {
  const info = getLowStock(product, color);
  if (!info) return null;

  const sizes = joinSizes(info.sizes);
  const single = info.sizes.length === 1;

  const title = info.lastPiece ? "Última peça disponível" : single ? "Última peça" : "Últimas peças";
  const detail = single ? `Tam. ${sizes}` : `nos tam. ${sizes}`;

  return (
    <div
      className="pointer-events-none absolute inset-x-3 top-3 flex justify-start"
      aria-label={`${title} ${detail}`}
    >
      <span className="flex max-w-full items-center gap-2 rounded-full bg-primary/90 py-1.5 pl-2.5 pr-3.5 text-[10px] font-medium uppercase tracking-[1.5px] text-secondary shadow-lg backdrop-blur-sm md:text-[11px]">
        {/* ponto pulsando para chamar atenção */}
        <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E3B7A0] opacity-75 motion-reduce:animate-none" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-[#E3B7A0]" />
        </span>
        <span className="truncate">
          {title}
          <span className="mx-1.5 opacity-50">·</span>
          <span className="font-semibold">{detail}</span>
        </span>
      </span>
    </div>
  );
}
