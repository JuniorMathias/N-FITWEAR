import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "./config";

export async function uploadImage(file: File) {
  const imageRef = ref(storage, `products/${Date.now()}-${file.name}`);

  const snapshot = await uploadBytes(imageRef, file);

  return await getDownloadURL(snapshot.ref);
}