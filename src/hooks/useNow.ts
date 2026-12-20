// src/hooks/useNow.ts
import { useEffect, useState } from "react";

/** Hora atual, atualizada a cada `intervalMs` (padrão: 1 min) */
export function useNow(intervalMs = 60000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}
