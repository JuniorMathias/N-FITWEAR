import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";

import {
  doc,
  setDoc,
} from "firebase/firestore";

import { auth, db } from "../firebase/config";

interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export async function registerUser(data: RegisterData) {
  const credential = await createUserWithEmailAndPassword(
    auth,
    data.email,
    data.password
  );

  await setDoc(doc(db, "users", credential.user.uid), {
    uid: credential.user.uid,
    firstName: data.firstName,
    lastName: data.lastName,
    email: data.email,
    user: "admin",
    createdAt: new Date(),
  });

  return credential.user;
}

export async function loginUser(
  email: string,
  password: string
) {
  const credential = await signInWithEmailAndPassword(
    auth,
    email,
    password
  );

  return credential.user;
}

export async function logoutUser() {
  await signOut(auth);
}