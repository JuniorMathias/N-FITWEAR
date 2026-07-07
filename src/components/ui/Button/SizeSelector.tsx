interface Props {
  sizes: string[];
  selectedSize: string | null;
  onSelect: (size: string | null) => void;
}

export function SizeSelector({
  sizes,
  selectedSize,
  onSelect,
}: Props) {
  return (
    <div className="mb-8">
        <h3 className="uppercase text-sm mb-3">
            Tamanho
        </h3>
        <div className="flex gap-3">
        {sizes.map((size) => (
            <button
            key={size}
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