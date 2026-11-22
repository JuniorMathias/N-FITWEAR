import { getCartSummary } from "../../utils/cartTotals";
import { useDiscounts } from "../../hooks/useDiscounts";
import { ArrowButton } from "../ui/Button/ArrowButton";
import { FaWhatsapp } from "react-icons/fa";
import { SectionTitle } from "../ui/SectionTitle/SectionTitle";
import type { Coupon } from "../../types/coupon";

type Props = {
  items: any[];
  form: any;
  setStep: React.Dispatch<React.SetStateAction<number>>;
  coupon: Coupon | null;
};

export function FinalStep({ items, form, setStep, coupon }: Props) {
  const { tiers, loading } = useDiscounts();

  if (loading) {
    return null;
  }

  const summary = getCartSummary(items, tiers, coupon);

  const send = () => {
    const message = `
*N-FITWEAR - NOVO PEDIDO*

━━━━━━━━━━━━━━━━━━

*Cliente*
${form.name}

*Endereço de entrega*
${form.address}, ${form.number}
${form.city}
CEP: ${form.cep}

*Forma de pagamento*
${form.payment === "pix" ? "PIX" : "Cartão"}

━━━━━━━━━━━━━━━━━━

*Itens do pedido*

${items
  .map(
    (i: any) => `• ${i.product.name}
  Cor: ${i.color}
  Tamanho: ${i.size}
  Quantidade: ${i.quantity}
  Preço unitário: R$ ${i.price.toFixed(2)}
  `,
  )
  .join("\n")}

━━━━━━━━━━━━━━━━━━

*Resumo*
Quantidade de itens: ${summary.totalItems}
Subtotal: R$ ${summary.subtotal.toFixed(2)}${
      summary.couponApplied && coupon
        ? `\nCupom aplicado: ${coupon.code} (${coupon.percent}% OFF)`
        : ""
    }
Desconto (${(summary.discountRate * 100).toFixed(0)}%): R$ ${summary.discountValue.toFixed(2)}
Total: R$ ${summary.total.toFixed(2)}

Obrigado pela preferência!
`;

    window.open(
      `https://wa.me/5585985104972?text=${encodeURIComponent(message)}`,
      "_blank",
    );
  };

  return (
    <div className="animate-fade-up max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-10">
        <SectionTitle title="Pedido pronto!" />

        <p className="text-neutral mt-6">
          Confira as informações abaixo e envie seu pedido para nossa equipe
          através do WhatsApp.
        </p>
      </div>

      {/* Card */}
      <div className="rounded-xl border border-neutral/20 bg-white p-8 shadow-sm">
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span>Cliente</span>
            <strong>{form.name}</strong>
          </div>

          <div className="flex justify-between">
            <span>Pagamento</span>
            <strong>{form.payment === "pix" ? "⚡ PIX" : "💳 Cartão"}</strong>
          </div>

          <div className="flex justify-between">
            <span>Itens</span>
            <strong>{summary.totalItems}</strong>
          </div>

          <div className="flex justify-between">
            <span>Subtotal</span>
            <strong>R$ {summary.subtotal.toFixed(2)}</strong>
          </div>

          {summary.couponApplied && coupon && (
            <div className="rounded-md bg-green-50 p-3 text-xs text-green-700">
              🏷️ Cupom <strong>{coupon.code}</strong> aplicado (
              {coupon.percent}% OFF)
            </div>
          )}

          {summary.discountRate > 0 && (
            <div className="flex justify-between text-green-600">
              <span>
                Desconto ({(summary.discountRate * 100).toFixed(0)}
                %)
              </span>

              <strong>- R$ {summary.discountValue.toFixed(2)}</strong>
            </div>
          )}

          <div className="border-t border-neutral/20 pt-4 mt-4 flex justify-between text-lg">
            <span>Total</span>

            <strong className="font-display">
              R$ {summary.total.toFixed(2)}
            </strong>
          </div>
        </div>
      </div>

      {/* Botões */}
      <div className="mt-10 flex justify-between items-center">
        <ArrowButton variant="neutral" onClick={() => setStep(2)}>
          Voltar
        </ArrowButton>

        <button onClick={send} className="btn-wpp">
          <FaWhatsapp size={24} />
          Enviar pelo WhatsApp
        </button>
      </div>
    </div>
  );
}