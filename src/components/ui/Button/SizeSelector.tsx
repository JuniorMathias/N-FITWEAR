interface Props {
  sizes: string[];
  selectedSize: string | null;
  onSelect: (size: string | null) => void;
  stock?: Record<string, number>;
}

export function SizeSelector({
  sizes,
  selectedSize,
  onSelect,
  stock,
}: Props) {
  const availableSizes = sizes.filter(
    (size) => (stock?.[size] ?? 0) > 0,
  );

  return (
    <div className="mb-8">
      <h3 className="uppercase text-sm mb-3">
        Tamanho
      </h3>

      <div className="flex gap-3">
        {availableSizes.map((size) => (
          <button
            key={size}
            type="button"
            onClick={() =>
              onSelect(selectedSize === size ? null : size)
            }
            className={`px-4 py-2 border cursor-pointer ${
              selectedSize === size
                ? "border-primary bg-white text-black"
                : "border-tertiary"
            }`}
          >
            {size}
          </button>
        ))}
      </div>
    </div>
  );
}