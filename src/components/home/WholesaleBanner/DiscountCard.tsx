interface DiscountCardProps {
  percentage: string;
  quantity: string;
}

export function DiscountCard({
  percentage,
  quantity,
}: DiscountCardProps) {
  return (
    <div className="text-center">
      <p
        className="
          font-display
          text-2xl
          sm:text-3xl
          md:text-4xl
          leading-none
        "
      >
        {percentage}
      </p>

      <p className="mt-1 text-xs sm:text-sm text-neutral">
        {quantity}
      </p>
    </div>
  );
}