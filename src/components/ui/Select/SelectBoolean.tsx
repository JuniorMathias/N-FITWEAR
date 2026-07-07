type Props = {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
};

export function SelectBoolean({
  label,
  value,
  onChange,
}: Props) {
  return (
    <div className="border rounded-xl p-6">
      <h2 className="font-semibold mb-3">{label}</h2>

      <select
        value={value ? "yes" : "no"}
        onChange={(e) =>
          onChange(e.target.value === "yes")
        }
        className="border p-2 rounded w-full"
      >
        <option value="no">Não</option>
        <option value="yes">Sim</option>
      </select>
    </div>
  );
}