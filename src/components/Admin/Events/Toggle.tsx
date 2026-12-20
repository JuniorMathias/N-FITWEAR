// src/components/Admin/Events/Toggle.tsx
export function Toggle({
  checked,
  onChange,
  label,
  small,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  small?: boolean;
}) {
  const track = small ? "h-5 w-9" : "h-6 w-11";
  const knob = small ? "h-4 w-4" : "h-5 w-5";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`flex ${track} shrink-0 cursor-pointer items-center rounded-full p-0.5 transition ${
        checked ? "justify-end bg-primary" : "bg-tertiary"
      }`}
    >
      <span className={`${knob} rounded-full bg-white shadow`} />
    </button>
  );
}
