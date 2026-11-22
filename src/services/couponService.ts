import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebase/config";
import type { Coupon } from "../types/coupon";

const COUPONS_DOC_REF = doc(db, "settings", "coupons");

export async function getCoupons(): Promise<Coupon[]> {
  const snapshot = await getDoc(COUPONS_DOC_REF);
  if (!snapshot.exists()) return [];
  const data = snapshot.data();
  return (data.coupons ?? []) as Coupon[];
}

export async function saveCoupons(coupons: Coupon[]): Promise<void> {
  const normalized = coupons.map((c) => ({
    ...c,
    code: c.code.trim().toUpperCase(),
  }));

  await setDoc(COUPONS_DOC_REF, { coupons: normalized }, { merge: true });
}

/** Usado no checkout: busca um cupom ativo pelo código digitado pelo cliente. */
export async function findCouponByCode(code: string): Promise<Coupon | null> {
  const coupons = await getCoupons();
  const normalized = code.trim().toUpperCase();
  const found = coupons.find(
    (c) => c.code === normalized && c.active !== false,
  );
  return found ?? null;
}