import { useEffect, useState } from "react";
import { FaRegTrashCan } from "react-icons/fa6";

import { getCartSummary } from "../../utils/cartTotals";
import { getDiscounts } from "../../services/discountService";
import type { DiscountTier } from "../../types/discount";
import { useCart } from "../Cart/CartContext";

export function CheckoutItem({ item }: any) {
  const {
    items,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
  } = useCart();

  const [tiers, setTiers] = useState<DiscountTier[]>([]);

  useEffect(() => {
    getDiscounts().then(setTiers);
  }, []);

  const image = item.product.gallery.find(
    (g: any) => g.color === item.color,
  )?.images?.[0];

  const summary = getCartSummary(items, tiers);

  // Preço original
  const originalPrice =
    item.product.price * item.quantity;

  // Preço com desconto individual
  const salePrice =
    item.price * item.quantity;

  /*
   * Menor quantidade necessária para ativar
   * qualquer desconto progressivo.
   *
   * Exemplo:
   * 6 peças = 30%
   * 10 peças = 40%
   *
   * minimumProgressiveQty = 6
   */
  const minimumProgressiveQty =
    tiers.length > 0
      ? Math.min(
          ...tiers.map((tier) => Number(tier.qty)),
        )
      : Infinity;

  /*
   * O progressivo só está ativo quando
   * o total de peças atingir o primeiro tier.
   */
  const hasProgressiveDiscount =
    summary.totalItems >= minimumProgressiveQty;

  /*
   * O desconto individual só aparece enquanto
   * NÃO atingiu a quantidade do progressivo.
   */
  const hasSaleDiscount =
    !hasProgressiveDiscount &&
    item.product.sale?.active &&
    !item.product.sale?.progressive &&
    item.price < item.product.price;


  return (
    <div className="flex gap-4 border-b py-4">
      <img
        src={image}
        alt={item.product.name}
        className="w-16 h-16 rounded-md object-cover border"
      />

      <div className="flex-1">
        <p className="font-medium">
          {item.product.name}
        </p>

        <p className="text-xs text-gray-500">
          Cor: {item.color} | Tamanho: {item.size}
        </p>

        {/* PREÇO */}
        <div className="mt-1">

          {/* PROGRESSIVO ATIVO */}
          {hasProgressiveDiscount ? (
            <>

              <p className="text-xs font-medium text-primary">
                 R$ {originalPrice.toFixed(2)}
              </p>

            </>
          ) : hasSaleDiscount ? (

            /* DESCONTO INDIVIDUAL */
            <>
              <p className="text-xs text-gray-400 line-through">
                R$ {originalPrice.toFixed(2)}
              </p>

              <p className="text-xs font-medium text-primary">
                R$ {salePrice.toFixed(2)}
              </p>

              <p className="text-[10px] text-green-600">
                {Math.round(
                  (1 - item.price / item.product.price) * 100,
                )}% OFF
              </p>
            </>
          ) : (

            /* SEM DESCONTO */
            <p className="text-xs">
              R$ {salePrice.toFixed(2)}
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
                item.size,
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
                item.size,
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
                item.size,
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