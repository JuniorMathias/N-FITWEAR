import { products } from "../../data/products";
import { getAllSizes } from "../../utils/getAllSizes";
import { ColorSelector } from "../ui/Button/ColorSelector";
import { SizeSelector } from "../ui/Button/SizeSelector";
import { useShop } from "./ShopContext";

export function ShopFilter() {
  const {
    category,
    setCategory,
    size,
    setSize,
    maxPrice,
    setMaxPrice,
    lowestPrice,
    highestPrice,
    color,
    setColor,
  } = useShop();

  const categories = [
    "all",
    ...new Set(products.map((p) => p.category)),
  ];

  const allSizes = getAllSizes();
  return (
    <aside className="w-full lg:w-72">
      <h3 className="mb-6 uppercase text-sm">Categorias</h3>

      <div className="space-y-4 border-t border-zinc-700 pt-4">
        {categories.map((cat) => {
          const count =
            cat === "all"
              ? products.length
              : products.filter((p) => p.category === cat).length;

          return (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className="flex justify-between w-full cursor-pointer"
            >
              <span>{cat === "all" ? "Todos" : cat}</span>
              <span>({count})</span>
            </button>
          );
        })}
      </div>

      {/* SIZE */}
      <div className="mt-12">
        <SizeSelector
          sizes={allSizes}
          selectedSize={size}
          onSelect={setSize}
        />
      </div>

      {/* COLORS */}
      <div className="mt-6">
        <h3 className="uppercase text-sm mb-6">Cores</h3>

       <ColorSelector
          colors={Array.from(
            new Set(products.flatMap((p) => p.colors))
          )}
          selectedColor={color === "all" ? null : color}
          onSelect={(c) => setColor(c)}
        />

      </div>

      {/* PRICE */}
      <div className="mt-6">
        <h3 className="uppercase text-sm mb-6">Preço</h3>

        <input
          type="range"
          min={lowestPrice}
          max={highestPrice}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full"
        />

        <div className="flex justify-between mt-4">
          <span>R$ {lowestPrice}</span>
          <span>R$ {maxPrice}</span>
        </div>
      </div>
    </aside>
  );
}