interface Props
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {}

export function FormButton({
  children,
  ...props
}: Props) {
  return (
    <button
      {...props}
      className="
        w-full
        rounded-lg
        bg-primary
        py-4
        font-semibold
        text-white
        transition
        hover:opacity-90
      "
    >
      {children}
    </button>
  );
}