import { useState } from "react";
import { ArrowButton } from "../ui/Button/ArrowButton";
import { CheckoutItem } from "../CheckoutProduct/CheckoutItem";
import { SectionTitle } from "../ui/SectionTitle/SectionTitle";
import type { Coupon } from "../../types/coupon";
import { useDiscounts } from "../../hooks/useDiscounts";
import { getCartSummary } from "../../utils/cartTotals";

type Props = {
  form: any;
  items: any[];
  setStep: React.Dispatch<React.SetStateAction<number>>;
  setForm: React.Dispatch<any>;
  coupon: Coupon | null;
};

export function ReviewStep({ form, items, setStep, setForm, coupon }: Props) {
  const [payment, setPayment] = useState<"card" | "pix" | null>(
    form.payment || null,
  );
  const { tiers, loading } = useDiscounts();

  const selectPayment = (method: "card" | "pix") => {
    setPayment(method);
    setForm((prev: any) => ({
      ...prev,
      payment: method,
    }));
  };

  const optionClass = (active: boolean) =>
    `border p-4 rounded-lg cursor-pointer transition ${
      active
        ? "border-primary bg-secondary"
        : "border-neutral/30 hover:border-neutral"
    }`;

  const summary = loading ? null : getCartSummary(items, tiers, coupon);

  const appliedTier =
    summary &&
    tiers
      .filter((t) => summary.totalItems >= Number(t.qty))
      .sort((a, b) => Number(b.qty) - Number(a.qty))[0];

  return (
    <div className="animate-fade-up">
      <SectionTitle title="Revisão do pedido" />

      {/* ENTREGA */}
      <div className="border rounded-lg p-5 mb-6 mt-4">
        <h3 className="font-medium mb-3">Dados de entrega</h3>

        <p>{form.name}</p>
        <p>
          {form.address}, {form.number}
        </p>
        <p>{form.city}</p>
        <p>CEP: {form.cep}</p>
      </div>

      {/* PAGAMENTO */}
      <div className="mb-6">
        <h3 className="font-medium mb-3">Forma de pagamento</h3>

        <div className="grid grid-cols-2 gap-4">
          <div
            onClick={() => selectPayment("card")}
            className={optionClass(payment === "card")}
          >
            💳 Cartão
          </div>

          <div
            onClick={() => selectPayment("pix")}
            className={optionClass(payment === "pix")}
          >
            ⚡ PIX
          </div>
        </div>
        {payment === "card" && (
          <div className="mt-3 rounded-md bg-secondary/20 p-3 text-xs text-neutral">
            💬 O link para pagamento com cartão será enviado via WhatsApp ao
            final do pedido.
          </div>
        )}
      </div>

      {/* ITENS */}
      <div className="space-y-4">
        {items.map((item) => (
          <CheckoutItem
            key={`${item.product.id}-${item.color}-${item.size}`}
            item={item}
          />
        ))}
      </div>

      {/* RESUMO */}
      {summary && (
        <div className="mt-6 border rounded-lg p-5 space-y-3 text-sm">
          <h3 className="font-medium mb-1">Resumo</h3>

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

          {summary.couponApplied && coupon && (
            <div className="rounded-md bg-green-50 p-3 text-xs text-green-700">
              🏷️ Cupom <strong>{coupon.code}</strong> aplicado (
              {coupon.percent}% OFF)
            </div>
          )}

          {summary.discountRate > 0 && (
            <div className="flex justify-between text-green-600">
              <span>
                Desconto ({(summary.discountRate * 100).toFixed(0)}%)
              </span>
              <span>- R$ {summary.discountValue.toFixed(2)}</span>
            </div>
          )}

          <div className="border-t pt-3 flex justify-between text-lg font-semibold">
            <span>Total</span>
            <span>R$ {summary.total.toFixed(2)}</span>
          </div>
        </div>
      )}

      {/* BUTTONS */}
      <div className="mt-8 flex justify-between">
        <ArrowButton variant="neutral" onClick={() => setStep(1)}>
          Voltar
        </ArrowButton>

        <ArrowButton
          variant="primary"
          disabled={!payment}
          onClick={() => setStep(3)}
        >
          Finalizar Pedido
        </ArrowButton>
      </div>
    </div>
  );
}