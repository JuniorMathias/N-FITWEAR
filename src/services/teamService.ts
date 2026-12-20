// src/services/teamService.ts
import { deleteApp, initializeApp } from "firebase/app";
import { createUserWithEmailAndPassword, getAuth, signOut } from "firebase/auth";
import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import { db, firebaseConfig } from "../firebase/config";

export interface TeamMember {
  uid: string;
  firstName: string;
  lastName: string;
  email: string;
  user: string;
}

export function subscribeToTeam(onChange: (list: TeamMember[]) => void): Unsubscribe {
  return onSnapshot(query(collection(db, "users"), where("user", "==", "admin")), (snap) =>
    onChange(
      snap.docs.map((d) => {
        // Documentos criados à mão no console podem não ter nome nem e-mail
        const data = d.data() as Partial<TeamMember>;
        return {
          uid: d.id,
          firstName: typeof data.firstName === "string" ? data.firstName : "",
          lastName: typeof data.lastName === "string" ? data.lastName : "",
          email: typeof data.email === "string" ? data.email : "",
          user: typeof data.user === "string" ? data.user : "",
        };
      })
    )
  );
}

/**
 * Cria a conta de um novo membro da equipe sem deslogar quem está criando:
 * usa uma instância separada do Firebase só para o cadastro.
 */
export async function createTeamMember(data: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}): Promise<void> {
  const secondary = initializeApp(firebaseConfig, `cadastro-${Date.now()}`);
  try {
    const secondaryAuth = getAuth(secondary);
    const credential = await createUserWithEmailAndPassword(
      secondaryAuth,
      data.email.trim(),
      data.password
    );
    await signOut(secondaryAuth);

    // Gravado pelo admin logado (as regras só deixam admin criar)
    await setDoc(doc(db, "users", credential.user.uid), {
      uid: credential.user.uid,
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      email: data.email.trim().toLowerCase(),
      user: "admin",
      createdAt: serverTimestamp(),
    });
  } finally {
    await deleteApp(secondary);
  }
}

/** Tira o acesso ao painel (a conta continua existindo, mas não entra mais) */
export async function revokeTeamMember(uid: string): Promise<void> {
  await updateDoc(doc(db, "users", uid), { user: "removido" });
}
