// src/components/Event/EventCountdown.tsx
import { useEffect, useState } from "react";

function parts(target: number) {
  const diff = Math.max(0, target - Date.now());
  return {
    done: diff === 0,
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    minutes: Math.floor((diff % 3600000) / 60000),
  };
}

/** Contagem regressiva (dias / horas / min) até o início do evento */
export function EventCountdown({ target }: { target: number }) {
  const [value, setValue] = useState(() => parts(target));

  useEffect(() => {
    const id = window.setInterval(() => setValue(parts(target)), 30000);
    return () => window.clearInterval(id);
  }, [target]);

  if (value.done) return null;

  const items = [
    [value.days, value.days === 1 ? "dia" : "dias"],
    [value.hours, "horas"],
    [value.minutes, "min"],
  ] as const;

  return (
    <div className="flex gap-2 text-secondary" aria-label="Tempo até o evento">
      {items.map(([n, label]) => (
        <div
          key={label}
          className="flex w-16 flex-col items-center rounded-xl bg-primary/80 py-2.5 backdrop-blur md:w-20 md:py-3"
        >
          <span className="font-display text-2xl md:text-3xl">{n}</span>
          <span className="text-[10px] uppercase tracking-[2px] opacity-80">{label}</span>
        </div>
      ))}
    </div>
  );
}
