import { useEffect, useState } from "react";
import type { DiscountTier } from "../../types/discount";
import { getDiscounts } from "../../services/discountService";
import { getCartSummary } from "../../utils/cartTotals";

type Props = {
  items: any[];
};

export function CheckoutDiscount({ items }: Props) {
  const [tiers, setTiers] = useState<DiscountTier[]>([]);
  const [loading, setLoading] = useState(true);

 useEffect(() => {
  getDiscounts()
    .then((data) => {
      console.log("tiers recebidos:", data);
      setTiers(data);
    })
    .catch((err) => {
      console.error("erro ao buscar descontos:", err);
    })
    .finally(() => setLoading(false));
}, []);
  if (loading) {
    return null;
  }

 

  const summary = getCartSummary(items, tiers);

  // qual tier bateu, pra mostrar a mensagem certa
 const appliedTier = tiers
  .filter((t) => summary.totalItems >= Number(t.qty))
  .sort((a, b) => Number(b.qty) - Number(a.qty))[0];

  return (
    <div className="border rounded-xl p-5 bg-neutral/5">
      <h3 className="font-semibold text-lg mb-4">Resumo do Pedido</h3>

      <div className="space-y-3 text-sm">
        <div className="flex justify-between">
          <span>Itens</span>
          <span>{summary.totalItems}</span>
        </div>

        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>R$ {summary.subtotal.toFixed(2)}</span>
        </div>

        {summary.discountRate > 0 && appliedTier && (
          <>
            <div className="flex justify-between text-green-600">
              <span>Desconto ({(summary.discountRate * 100).toFixed(0)}%)</span>
              <span>- R$ {summary.discountValue.toFixed(2)}</span>
            </div>

            <div className="rounded-md bg-green-50 p-3 text-xs text-green-700">
              🔥 Promoção progressiva aplicada: {appliedTier.percent}% OFF (
              {appliedTier.qty}+ peças)
            </div>
          </>
        )}

        <div className="border-t pt-3 flex justify-between text-lg font-semibold">
          <span>Total</span>
          <span>R$ {summary.total.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}