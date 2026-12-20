// src/hooks/useHomeLayout.ts
import { useEffect, useState } from "react";
import { subscribeToHomeLayout } from "../services/homeLayoutService";
import type { HomeLayout } from "../types/homeLayout";

export function useHomeLayout() {
  const [layout, setLayout] = useState<HomeLayout | null>(null);

  useEffect(() => subscribeToHomeLayout(setLayout), []);

  return { layout, loading: layout === null };
}
