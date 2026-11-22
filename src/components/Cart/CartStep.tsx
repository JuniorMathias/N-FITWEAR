import { CheckoutDiscount } from "../CheckoutProduct/CheckoutDiscount";
import { CheckoutItem } from "../CheckoutProduct/CheckoutItem";
import { ArrowButton } from "../ui/Button/ArrowButton";
import { SectionTitle } from "../ui/SectionTitle/SectionTitle";
import type { Coupon } from "../../types/coupon";

type Props = {
  items: any[];
  setStep: React.Dispatch<React.SetStateAction<number>>;
  coupon: Coupon | null;
  setCoupon: React.Dispatch<React.SetStateAction<Coupon | null>>;
};

export function CartStep({ items, setStep, coupon, setCoupon }: Props) {
  const canProceed = items.length > 0;

  return (
    <div>
      <SectionTitle title="Seu pedido" />

      {items.length === 0 ? (
        <p className="text-gray-500">Seu carrinho está vazio.</p>
      ) : (
        <>
          <div className="space-y-4">
            {items.map((item) => (
              <CheckoutItem
                key={`${item.product.id}-${item.color}-${item.size}`}
                item={item}
              />
            ))}
          </div>

          <div className="mt-6">
            <CheckoutDiscount
              items={items}
              coupon={coupon}
              onCouponChange={setCoupon}
            />
          </div>

          <div className="mt-8 flex justify-end">
            <ArrowButton
              variant="primary"
              disabled={!canProceed}
              onClick={() => setStep(1)}
            >
              Continuar
            </ArrowButton>
          </div>
        </>
      )}
    </div>
  );
}