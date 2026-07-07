type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
};

export function TagsInput({
  label,
  value,
  onChange,
  placeholder,
}: Props) {
  return (
    <div className="border rounded-xl p-6">
      <h2 className="font-semibold mb-3">{label}</h2>

      <input
        className="border p-2 w-full rounded"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />

      <p className="text-xs text-gray-500 mt-2">
        Separe por vírgula
      </p>
    </div>
  );
}