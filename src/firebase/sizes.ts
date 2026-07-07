import {
  addDoc,
  collection,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { db } from "./config";

/* ---------------- CREATE OR GET ---------------- */
export async function getOrCreateSize(name: string) {
  const normalized = name.toLowerCase().trim();

  const q = query(
    collection(db, "sizes"),
    where("name", "==", normalized)
  );

  const snap = await getDocs(q);

  if (!snap.empty) return snap.docs[0].id;

  const docRef = await addDoc(collection(db, "sizes"), {
    name: normalized,
    createdAt: new Date(),
  });

  return docRef.id;
}

/* ---------------- LIST ---------------- */
export async function getSizes() {
  const snap = await getDocs(collection(db, "sizes"));

  return snap.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as { name: string }),
  }));
}