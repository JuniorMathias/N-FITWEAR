import {
  addDoc,
  collection,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { db } from "./config";

/* ---------------- CREATE OR GET ---------------- */
export async function getOrCreateCategory(name: string) {
  const normalized = name.toLowerCase().trim();

  const q = query(
    collection(db, "categories"),
    where("name", "==", normalized)
  );

  const snap = await getDocs(q);

  if (!snap.empty) return snap.docs[0].id;

  const docRef = await addDoc(collection(db, "categories"), {
    name: normalized,
    createdAt: new Date(),
  });

  return docRef.id;
}

/* ---------------- LIST ---------------- */
export async function getCategories() {
  const snap = await getDocs(collection(db, "categories"));

  return snap.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as { name: string }),
  }));
}