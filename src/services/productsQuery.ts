import {
  collection,
  doc,
  getDoc,
  query,
  where,
  getDocs,
  onSnapshot,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "../firebase/config";
import type { Product } from "../types/product";

function docToProduct(doc: {
  id: string;
  data: () => Record<string, unknown>;
}): Product {
  return { id: doc.id, ...doc.data() } as Product;
}

/** Busca um produto pelo id do documento no Firestore. */
export async function getProductById(
  id: string
): Promise<Product | undefined> {
  const snapshot = await getDoc(doc(db, "products", id));
  if (!snapshot.exists()) return undefined;
  return { id: snapshot.id, ...snapshot.data() } as Product;
}

/** Busca todos os produtos uma única vez (sem realtime). */
export async function getAllProducts(): Promise<Product[]> {
  const snapshot = await getDocs(collection(db, "products"));
  return snapshot.docs.map(docToProduct);
}

/** Busca um produto pelo slug. */
export async function getProductBySlug(
  slug: string
): Promise<Product | undefined> {
  const q = query(collection(db, "products"), where("slug", "==", slug));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return undefined;
  return docToProduct(snapshot.docs[0]);
}

/** Busca produtos por categoria. */
export async function getProductsByCategory(
  category: string
): Promise<Product[]> {
  const q = query(
    collection(db, "products"),
    where("category", "==", category)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(docToProduct);
}

/**
 * Escuta a coleção "products" em tempo real — sempre que um produto for
 * criado/editado/removido no Firestore, o callback roda de novo automaticamente.
 * Retorna a função de unsubscribe (chame no cleanup do useEffect).
 */
export function subscribeToProducts(
  onChange: (products: Product[]) => void
): Unsubscribe {
  return onSnapshot(collection(db, "products"), (snapshot) => {
    onChange(snapshot.docs.map(docToProduct));
  });
}