type Option = {
  id: string;
  name: string;
};

type Props = {
  label: string;
  options: Option[];
  selected: string[];
  onChange: (value: string[]) => void;
};

export function CheckboxGroup({
  label,
  options,
  selected,
  onChange,
}: Props) {
  function toggle(id: string) {
    const exists = selected.includes(id);

    onChange(
      exists
        ? selected.filter((v) => v !== id)
        : [...selected, id]
    );
  }

  return (
    <div className="border rounded-xl p-6">
      <h2 className="font-semibold mb-3">{label}</h2>

      <div className="flex flex-wrap gap-3">
        {options.map((opt) => (
          <label
            key={opt.id}
            className="flex items-center gap-2"
          >
            <input
              type="checkbox"
              checked={selected.includes(opt.id)}
              onChange={() => toggle(opt.id)}
            />
            {opt.name}
          </label>
        ))}
      </div>
    </div>
  );
}