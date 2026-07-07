import type { ProductColor } from "../types/product";

export const COLOR_LABELS = {
  en: {
    blue: "Blue",
    brown: "Brown",
    pink: "Pink",
    yellow: "Yellow",
  },
  pt: {
    blue: "Azul",
    brown: "Marrom",
    pink: "Rosa",
    yellow: "Amarelo",
  },
} as const;

export type Locale = keyof typeof COLOR_LABELS;

export function getColorLabel(
  color: ProductColor,
  locale: Locale = "en"
) {
  return COLOR_LABELS[locale][color];
}