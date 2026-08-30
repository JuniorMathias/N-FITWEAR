import { useState } from "react";
import { ArrowButton } from "../ui/Button/ArrowButton";
import { CheckoutItem } from "../CheckoutProduct/CheckoutItem";
import { SectionTitle } from "../ui/SectionTitle/SectionTitle";

type Props = {
  form: any;
  items: any[];
  setStep: React.Dispatch<React.SetStateAction<number>>;
  setForm: React.Dispatch<any>;
};

export function ReviewStep({ form, items, setStep, setForm }: Props) {
  const [payment, setPayment] = useState<"card" | "pix" | null>(
    form.payment || null,
  );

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
