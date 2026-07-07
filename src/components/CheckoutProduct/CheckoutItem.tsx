import { FaRegTrashCan } from "react-icons/fa6";
import { getCartSummary } from "../../utils/cartTotals";
import { useCart } from "../Cart/CartContext";
import { getColorLabel } from "../../utils/translations";

export function CheckoutItem({ item }: any) {
  const {
    items,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
  } = useCart();

  const image =
    item.product.gallery.find(
      (g: any) => g.color === item.color
    )?.images?.[0];

  const summary = getCartSummary(items);

  const originalPrice =
    item.product.price * item.quantity;

  const hasProgressiveDiscount =
    item.product.sale?.active &&
    item.product.sale?.progressive &&
    summary.discountRate > 0;

  const discountedPrice =
    originalPrice *
    (1 - summary.discountRate);

  return (
    <div className="flex gap-4 border-b py-4">
      <img
        src={image}
        className="w-16 h-16 rounded-md object-cover border"
      />

      <div className="flex-1">
        <p className="font-medium">
          {item.product.name}
        </p>

        <p className="text-xs text-gray-500">
          Cor: {getColorLabel(item.color, "pt")} | Tamanho: {item.size}
        </p>

        {/* PREÇO */}
        <div className="mt-1">
          {hasProgressiveDiscount ? (
            <>
              <p className="text-xs text-gray-400 line-through">
                R$ {originalPrice.toFixed(2)}
              </p>

              <p className="text-xs font-medium text-primary">
                R$ {discountedPrice.toFixed(2)}
              </p>

              <p className="text-[10px] text-green-600">
                {summary.discountRate * 100}% OFF
              </p>
            </>
          ) : (
            <p className="text-xs">
              R$ {originalPrice.toFixed(2)}
            </p>
          )}
        </div>

        {/* CONTROLES */}
        <div className="flex items-center gap-2 mt-2">
          <button
            onClick={() =>
              decreaseQuantity(
                item.product.id,
                item.color,
                item.size
              )
            }
            className="px-2 border"
          >
            -
          </button>

          <span>{item.quantity}</span>

          <button
            onClick={() =>
              increaseQuantity(
                item.product.id,
                item.color,
                item.size
              )
            }
            className="px-2 border"
          >
            +
          </button>

          <button
            onClick={() =>
              removeItem(
                item.product.id,
                item.color,
                item.size
              )
            }
            className="text-red-500 text-xs ml-3 cursor-pointer"
          >
            <FaRegTrashCan />
          </button>
        </div>
      </div>
    </div>
  );
}