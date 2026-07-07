import {
  addDoc,
  collection,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { db } from "./config";

/* ---------------- CREATE OR GET ---------------- */
export async function getOrCreateColor(name: string) {
  const normalized = name.toLowerCase().trim();

  const q = query(
    collection(db, "colors"),
    where("name", "==", normalized)
  );

  const snap = await getDocs(q);

  if (!snap.empty) return snap.docs[0].id;

  const docRef = await addDoc(collection(db, "colors"), {
    name: normalized,
    createdAt: new Date(),
  });

  return docRef.id;
}

/* ---------------- LIST ---------------- */
export async function getColors() {
  const snap = await getDocs(collection(db, "colors"));

  return snap.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as { name: string }),
  }));
}