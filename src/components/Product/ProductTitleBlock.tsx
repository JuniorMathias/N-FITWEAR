import type { Product } from "../../types/product";

interface ProductTitleBlockProps {
  product: Pick<Product, "titles" | "subtitles">;
}

export default function ProductTitleBlock({ product }: ProductTitleBlockProps) {
  const hasTitles = Boolean(product.titles && product.titles.length > 0);
  const hasSubtitles =
    Boolean(product.subtitles) && product.subtitles!.length > 0;

  if (!hasTitles && !hasSubtitles) return null;

  return (
    <section className="mt-12 border-t border-neutral-200 pt-10 sm:mt-16 sm:pt-12">
      {/* Cabeçalho */}
      <div className="mb-8 flex items-center gap-4">
        <div className="h-px w-8 bg-neutral-900" />

        <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-neutral-900">
          Descrição
        </h2>

        <div className="h-px flex-1 bg-neutral-200" />
      </div>

      <div className="max-w-3xl">
        {/* Título */}
        {hasTitles && (
          <>
            {product.titles!.map((t, index) => (
              <h3 key={index} className="mb-5 text-xl font-semibold leading-tight tracking-tight text-neutral-950 sm:text-2xl">
                {t}
              </h3>
            ))}
            <div className="mt-3 mb-6 h-px bg-neutral-200" />
          </>
        )}

        {/* Subtítulos / descrição */}
        {hasSubtitles && (
          <div className="space-y-4">
            {product.subtitles!.map((subtitle, index) => (
              <p
                key={index}
                className={`text-sm leading-7 sm:text-base ${
                  index === 0
                    ? "font-medium text-neutral-800"
                    : "text-neutral-500"
                }`}
              >
                {subtitle}
              </p>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
