import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "neutral";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
};

export function ArrowButton({
  variant = "primary",
  className = "",
  disabled,
  ...props
}: Props) {
  const base =
    "px-5 py-3 text-sm font-medium tracking-wide transition-all duration-300 active:scale-95 relative overflow-hidden";

  const styles = {
    primary:
      "bg-primary text-white hover:opacity-90",
    secondary:
      "bg-secondary text-primary hover:opacity-80",
    neutral:
      "bg-transparent border border-neutral text-primary hover:bg-neutral/10",
  };

  const disabledStyle =
    "disabled:opacity-40 disabled:cursor-not-allowed disabled:grayscale";

  return (
    <button
      {...props}
      disabled={disabled}
      className={`
        cursor-pointer
        ${base}
        ${styles[variant]}
        ${disabledStyle}
        ${className}
      `}
    />
  );
}