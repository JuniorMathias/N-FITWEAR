interface Props
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export function FormInput({
  label,
  ...props
}: Props) {
  return (
    <div className="space-y-2">
      <label className="font-medium">
        {label}
      </label>

      <input
        {...props}
        className="
          w-full
          rounded-lg
          border
          border-neutral-300
          px-4
          py-3
          outline-none
          transition
          focus:border-primary
        "
      />
    </div>
  );
}