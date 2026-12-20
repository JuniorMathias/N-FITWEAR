// src/services/homeLayoutService.ts
import { doc, onSnapshot, setDoc, type Unsubscribe } from "firebase/firestore";
import { db } from "../firebase/config";
import { DEFAULT_HOME_LAYOUT, type HomeLayout } from "../types/homeLayout";

// Mesmo padrão dos descontos, avisos e banners: coleção "settings"
const HOME_LAYOUT_DOC_REF = doc(db, "settings", "homeLayout");

/** Escuta em tempo real: quando o admin salva, a home atualiza sozinha. */
export function subscribeToHomeLayout(
  onChange: (layout: HomeLayout) => void
): Unsubscribe {
  return onSnapshot(
    HOME_LAYOUT_DOC_REF,
    (snapshot) => {
      const data = snapshot.exists()
        ? (snapshot.data() as Partial<HomeLayout>)
        : {};
      onChange({
        novidades: data.novidades ?? DEFAULT_HOME_LAYOUT.novidades,
        collectionsOrder:
          data.collectionsOrder ?? DEFAULT_HOME_LAYOUT.collectionsOrder,
      });
    },
    (error) => {
      console.error("Erro ao buscar a organização da home:", error);
      onChange(DEFAULT_HOME_LAYOUT);
    }
  );
}

/** Salva só o campo alterado, sem apagar o outro. */
export async function saveHomeLayout(patch: Partial<HomeLayout>): Promise<void> {
  await setDoc(HOME_LAYOUT_DOC_REF, patch, { merge: true });
}
