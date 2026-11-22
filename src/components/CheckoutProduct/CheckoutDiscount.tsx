import { useEffect, useState } from "react";
import type { DiscountTier } from "../../types/discount";
import type { Coupon } from "../../types/coupon";
import { getDiscounts } from "../../services/discountService";
import { findCouponByCode } from "../../services/couponService";
import { getCartSummary } from "../../utils/cartTotals";
import { useToast } from "../ui/Toast/ToastContext";

type Props = {
  items: any[];
  coupon: Coupon | null;
  onCouponChange: (coupon: Coupon | null) => void;
};

export function CheckoutDiscount({ items, coupon, onCouponChange }: Props) {
  const [tiers, setTiers] = useState<DiscountTier[]>([]);
  const [loading, setLoading] = useState(true);

  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState<string | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    getDiscounts()
      .then((data) => setTiers(data))
      .catch(() => addToast("erro ao buscar descontos:", "error"))
      .finally(() => setLoading(false));
  }, []);

  async function handleApplyCoupon() {
  const code = couponInput.trim();
  if (!code) return;

  setCheckingCoupon(true);
  setCouponError(null);
  try {
    const found = await findCouponByCode(code);
    if (!found) {
      onCouponChange(null);
      setCouponError("Cupom inválido ou expirado.");
      return;
    }
    onCouponChange(found);
  } catch {
    addToast("erro ao validar cupom:", "error")
    setCouponError("Erro ao validar cupom. Tente novamente.");
  } finally {
    setCheckingCoupon(false);
  }
}

  function handleRemoveCoupon() {
    onCouponChange(null);
    setCouponInput("");
    setCouponError(null);
  }

  if (loading) {
    return null;
  }

  const summary = getCartSummary(items, tiers, coupon);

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

        {summary.progressiveRate > 0 && appliedTier && (
          <div className="rounded-md bg-green-50 p-3 text-xs text-green-700">
            🔥 Promoção progressiva aplicada: {appliedTier.percent}% OFF (
            {appliedTier.qty}+ peças)
          </div>
        )}

        <div className="pt-1 space-y-2">
          {!coupon ? (
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => {
                  setCouponInput(e.target.value.toUpperCase());
                  setCouponError(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleApplyCoupon();
                  }
                }}
                placeholder="Código do cupom"
                className="flex-1 border rounded px-2 py-1.5 text-sm uppercase"
              />
              <button
                type="button"
                onClick={handleApplyCoupon}
                disabled={checkingCoupon || !couponInput.trim()}
                className="border rounded px-3 py-1.5 text-sm disabled:opacity-50"
              >
                {checkingCoupon ? "Validando..." : "Aplicar"}
              </button>
            </div>
          ) : summary.couponApplied ?  (
            <div className="flex items-center justify-between rounded-md bg-green-50 p-3 text-xs text-green-700">
              <span>
                Cupom <strong>{coupon.code}</strong> aplicado (
                {coupon.percent}% OFF)
              </span>
              <button
                type="button"
                onClick={handleRemoveCoupon}
                className="text-green-700 underline"
              >
                Remover
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between rounded-md bg-amber-50 p-3 text-xs text-amber-700">
              <span>
                Cupom <strong>{coupon.code}</strong> válido exclusivamente
                para compras no varejo.
              </span>
              <button
                type="button"
                onClick={handleRemoveCoupon}
                className="text-amber-700 underline"
              >
                Remover
              </button>
            </div>
          )}

          {couponError && (
            <p className="text-xs text-red-600">{couponError}</p>
          )}
        </div>

        {summary.discountRate > 0 && (
          <div className="flex justify-between text-green-600">
            <span>Desconto ({(summary.discountRate * 100).toFixed(0)}%)</span>
            <span>- R$ {summary.discountValue.toFixed(2)}</span>
          </div>
        )}

        <div className="border-t pt-3 flex justify-between text-lg font-semibold">
          <span>Total</span>
          <span>R$ {summary.total.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}