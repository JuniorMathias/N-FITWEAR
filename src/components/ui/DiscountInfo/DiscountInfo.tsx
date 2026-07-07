import { DISCOUNTINFO } from "../../../constants/discountInfo";

export function DiscountInfo() {
  return (
    <div className="mb-4 rounded-lg">
      <h3 className="mb-3 text-sm uppercase font-semibold">
        Compre mais, pague menos!
      </h3>

      <div className="flex flex-col gap-2 text-sm">
        {DISCOUNTINFO.map((item) => (
        <div key={item.percent} 
            className={`flex justify-between rounded bg-secondary/20 px-2 py-1 
            ${ item.highlight 
                ? "bg-secondary/20 text-gray-800"
                : "bg-tertiary text-white"
            }`}>
          <span >
            {item.percent}
          </span>
          <span>{item.qty}</span>
        </div>
         ))}
      </div>
    </div>
  );
}