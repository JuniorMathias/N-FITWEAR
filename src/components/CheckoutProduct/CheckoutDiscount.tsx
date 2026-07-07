import { getCartSummary } from "../../utils/cartTotals";

type Props = {
  items: any[];
};

export function CheckoutDiscount({
  items,
}: Props) {
  const summary = getCartSummary(items);

  return (
    <div className="border rounded-xl p-5 bg-neutral/5">
      <h3 className="font-semibold text-lg mb-4">
        Resumo do Pedido
      </h3>

      <div className="space-y-3 text-sm">
        <div className="flex justify-between">
          <span>Itens</span>
          <span>{summary.totalItems}</span>
        </div>

        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>
            R$ {summary.subtotal.toFixed(2)}
          </span>
        </div>

        {summary.discountRate > 0 && (
          <>
            <div className="flex justify-between text-green-600">
              <span>
                Desconto (
                {(summary.discountRate * 100).toFixed(0)}
                %)
              </span>

              <span>
                - R${" "}
                {summary.discountValue.toFixed(
                  2
                )}
              </span>
            </div>

            <div className="rounded-md bg-green-50 p-3 text-xs text-green-700">
              {summary.discountRate === 0.4
                ? "🔥 Promoção progressiva aplicada: 40% OFF (10+ peças)"
                : "🔥 Promoção progressiva aplicada: 30% OFF (6+ peças)"}
            </div>
          </>
        )}

        <div className="border-t pt-3 flex justify-between text-lg font-semibold">
          <span>Total</span>

          <span>
            R$ {summary.total.toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  );
}