// src/services/productOptionsService.ts
import {
  doc,
  getDoc,
  setDoc,
  arrayUnion,
} from "firebase/firestore";
import { db } from "../firebase/config"; // ajuste o caminho
import type { ProductCategory, ProductColor } from "../types/product";

const OPTIONS_DOC_REF = doc(db, "settings", "productOptions");

const FALLBACK_COLORS: ProductColor[] = ["azul", "marrom", "rosa", "amarelo"];
const FALLBACK_CATEGORIES: ProductCategory[] = [
  "conjunto",
  "macaquinho",
  "cropped",
];

interface ProductOptions {
  colors: string[];
  categories: string[];
}

export async function getProductOptions(): Promise<ProductOptions> {
  const snapshot = await getDoc(OPTIONS_DOC_REF);

  if (!snapshot.exists()) {
    // primeira vez: já popula o doc com os valores padrão
    await setDoc(OPTIONS_DOC_REF, {
      colors: FALLBACK_COLORS,
      categories: FALLBACK_CATEGORIES,
    });
    return { colors: FALLBACK_COLORS, categories: FALLBACK_CATEGORIES };
  }

  const data = snapshot.data();
  return {
    colors: data.colors ?? FALLBACK_COLORS,
    categories: data.categories ?? FALLBACK_CATEGORIES,
  };
}

export async function addColorOption(color: string): Promise<void> {
  await setDoc(
    OPTIONS_DOC_REF,
    { colors: arrayUnion(color) },
    { merge: true }
  );
}

export async function addCategoryOption(category: string): Promise<void> {
  await setDoc(
    OPTIONS_DOC_REF,
    { categories: arrayUnion(category) },
    { merge: true }
  );
}