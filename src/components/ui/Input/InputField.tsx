interface Props {
  label: string;
  value: string;
  type?: string;
  placeholder?: string;
  onChange: (value: string) => void;
}

export function InputField({
  label,
  value,
  type = "text",
  placeholder,
  onChange,
}: Props) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-semibold text-gray-700">
        {label}
      </label>

      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="
          w-full
          rounded-xl
          border
          border-gray-300
          bg-white
          px-4
          py-3
          outline-none
          transition
          duration-200
          focus:border-primary
          focus:ring-4
          focus:ring-primary/20
        "
      />
    </div>
  );
}