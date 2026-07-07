import { addDoc, collection } from "firebase/firestore";
import { db } from "./config";

export interface ProductData {
  name: string;
  slug: string;
  categoryId: string;

  price: number;
  quantity: number;

  discount: {
    active: boolean;
    percentage: number;
    progressive: boolean;
  };

  colorIds: string[];
  sizeIds: string[];

  imageUrls: string[];
}

export async function createProduct(data: ProductData) {
  await addDoc(collection(db, "products"), {
    ...data,
    createdAt: new Date(),
  });
}