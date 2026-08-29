// src/services/discountService.ts
import {
  doc,
  getDoc,
  setDoc,
} from "firebase/firestore";
import { db } from "../firebase/config"; // ajuste o caminho conforme seu projeto
import type { DiscountTier } from "../types/discount";

const DISCOUNTS_DOC_REF = doc(db, "settings", "discounts");

export async function getDiscounts(): Promise<DiscountTier[]> {
  const snapshot = await getDoc(DISCOUNTS_DOC_REF);

  if (!snapshot.exists()) {
    return [];
  }

  const data = snapshot.data();
  return data.tiers ?? [];
}

export async function saveDiscounts(tiers: DiscountTier[]): Promise<void> {
  await setDoc(DISCOUNTS_DOC_REF, { tiers });
}