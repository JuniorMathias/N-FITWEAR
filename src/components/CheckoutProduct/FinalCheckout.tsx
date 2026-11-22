import { useState } from "react";
import { useCart } from "../../components/Cart/CartContext";
import type { Coupon } from "../../types/coupon";

import { CheckoutProgress } from "./CheckoutProgress";

import { CartStep } from "../../components/Cart/CartStep";
import { AddressStep } from "../../components/Cart/AddressStep";
import { ReviewStep } from "../../components/Cart/ReviewStep";
import { FinalStep } from "../../components/Cart/FinalStep";

export function FinalCheckout() {
  const { items } = useCart();

  const [step, setStep] = useState(0);
  const [coupon, setCoupon] = useState<Coupon | null>(null);

  const [form, setForm] = useState({
    name: "",
    cep: "",
    address: "",
    city: "",
    number: "",
  });

  return (
    <main className="max-w-5xl mx-auto px-6 pb-20">
      <CheckoutProgress step={step} />

      <div className="mt-10">
        {step === 0 && (
          <CartStep
            items={items}
            setStep={setStep}
            coupon={coupon}
            setCoupon={setCoupon}
          />
        )}

        {step === 1 && (
          <AddressStep form={form} setForm={setForm} setStep={setStep} />
        )}

        {step === 2 && (
          <ReviewStep
            form={form}
            items={items}
            setStep={setStep}
            setForm={setForm}
            coupon={coupon}
          />
        )}

        {step === 3 && (
          <FinalStep
            form={form}
            items={items}
            setStep={setStep}
            coupon={coupon}
          />
        )}
      </div>
    </main>
  );
}