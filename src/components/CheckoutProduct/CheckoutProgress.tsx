type Props = {
  step: number;
};

export function CheckoutProgress({ step }: Props) {
  const steps = ["Carrinho", "Endereço", "Revisão", "Finalizar"];

  return (
    <div className="mb-10">
      <div className="flex items-center justify-between">
        {steps.map((label, index) => {
          const active = index <= step;

          return (
            <div key={label} className="flex-1 text-center">
              <div
                className={`h-1 mb-2 ${
                  active ? "bg-black" : "bg-gray-200"
                }`}
              />
              <p
                className={`text-xs ${
                  active ? "text-black" : "text-gray-400"
                }`}
              >
                {label}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}