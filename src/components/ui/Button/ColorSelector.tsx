import type { ProductColor } from "../../../types/product";
import { colorMap } from "../../Collections/collections.constants";

interface Props {
  colors: ProductColor[];
  selectedColor: ProductColor | null;
  onSelect: (color: ProductColor) => void;
  stock?: Partial<Record<ProductColor, Record<string, number>>>;
}

export function ColorSelector({
  colors,
  selectedColor,
  onSelect,
  stock,
}: Props) {
  const availableColors = colors.filter((color) => {
    const colorStock = stock?.[color];

    if (!colorStock) return false;

    return Object.values(colorStock).some(
      (quantity) => quantity > 0,
    );
  });

  return (
    <div className="flex gap-2 mt-3">
      {availableColors.map((color) => (
        <button
          key={color}
          type="button"
          onClick={() => onSelect(color)}
          aria-label={color}
          className={`w-5 h-5 rounded-full border transition-all cursor-pointer
            ${
              selectedColor === color
                ? "border-primary scale-110"
                : "border-transparent"
            }
          `}
          style={{
            backgroundColor: colorMap[color],
          }}
        />
      ))}
    </div>
  );
}