import {
  collection,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase/config";
import type {
  Product,
  ProductColor,
  ProductImageGroup,
  ProductStock,
} from "../types/product";

export type ImagesByColor = Partial<Record<ProductColor, File[]>>;

const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

/** Sobe um único arquivo para o Cloudinary e retorna a URL pública da imagem. */
async function uploadToCloudinary(file: File, folder: string): Promise<string> {
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
    throw new Error(
      "Configuração do Cloudinary ausente. Defina VITE_CLOUDINARY_CLOUD_NAME e VITE_CLOUDINARY_UPLOAD_PRESET no .env",
    );
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
  formData.append("folder", folder);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
    { method: "POST", body: formData },
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Falha no upload da imagem (Cloudinary): ${errText}`);
  }

  const data = await response.json();
  return data.secure_url as string;
}

/**
 * Faz upload de todas as imagens (organizadas por cor) para o Cloudinary
 * e retorna a galeria já com as URLs públicas.
 */
export async function uploadProductImages(
  slug: string,
  imagesByColor: ImagesByColor,
): Promise<ProductImageGroup[]> {
  const gallery: ProductImageGroup[] = [];

  for (const [color, files] of Object.entries(imagesByColor) as [
    ProductColor,
    File[],
  ][]) {
    if (!files || files.length === 0) continue;

    const folder = `products/${slug}/${color}`;
    const urls = await Promise.all(
      files.map((file) => uploadToCloudinary(file, folder)),
    );

    gallery.push({ color, images: urls });
  }

  return gallery;
}

/** Soma todo o estoque (todas as cores/tamanhos) para preencher `quantity`. */
export function calculateTotalQuantity(stock: ProductStock): number {
  return Object.values(stock).reduce((totalColor, sizesMap) => {
    if (!sizesMap) return totalColor;

    const colorTotal = Object.values(sizesMap).reduce(
      (sum, qty) => sum + (Number(qty) || 0),
      0,
    );
    return totalColor + colorTotal;
  }, 0);
}

interface CreateProductInput {
  name: string;
  slug: string;
  category: string;
  price: number;
  sizes: string[];
  colors: ProductColor[];
  featured: boolean;
  stock: ProductStock;
  sale: Product["sale"];
  bestSellerConfig?: Product["bestSellerConfig"];
  imagesByColor: ImagesByColor;
}

/**
 * Cria um produto completo: sobe as imagens, calcula a quantidade total
 * e salva o documento na coleção "products" do Firestore.
 */
export async function createProduct(
  input: CreateProductInput,
): Promise<string> {
  const { imagesByColor, stock, slug, ...rest } = input;

  const gallery = await uploadProductImages(slug, imagesByColor);
  const quantity = calculateTotalQuantity(stock);

  const payload: Record<string, unknown> = {
    ...rest,
    slug,
    stock,
    quantity,
    gallery,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  // Firestore não aceita `undefined` em nenhum campo — remove antes de salvar.
  Object.keys(payload).forEach((key) => {
    if (payload[key] === undefined) delete payload[key];
  });

  const docRef = await addDoc(collection(db, "products"), payload);

  return docRef.id;
}

interface UpdateProductInput {
  name: string;
  slug: string;
  category: string;
  price: number;
  sizes: string[];
  colors: ProductColor[];
  featured: boolean;
  stock: ProductStock;
  sale: Product["sale"];
  bestSellerConfig?: Product["bestSellerConfig"];
  /** imagens já existentes que devem ser mantidas (o que o usuário não removeu na tela) */
  existingGallery: ProductImageGroup[];
  /** novas imagens escolhidas nesta edição, organizadas por cor */
  imagesByColor: ImagesByColor;
}

/**
 * Atualiza um produto existente: sobe eventuais imagens novas, junta com as
 * imagens existentes que o usuário decidiu manter, recalcula a quantidade
 * total e grava as mudanças no Firestore.
 *
 * Observação: remover uma imagem aqui apaga só a referência no Firestore —
 * o arquivo continua hospedado no Cloudinary (não há como apagar do
 * Cloudinary a partir do navegador sem expor a API Secret).
 */
export async function updateProduct(
  id: string,
  input: UpdateProductInput,
): Promise<void> {
  const { imagesByColor, existingGallery, stock, slug, ...rest } = input;

  const newUploads = await uploadProductImages(slug, imagesByColor);

  const galleryMap: Partial<Record<ProductColor, string[]>> = {};

  existingGallery.forEach((group) => {
    galleryMap[group.color] = [...group.images];
  });

  newUploads.forEach((group) => {
    galleryMap[group.color] = [
      ...(galleryMap[group.color] ?? []),
      ...group.images,
    ];
  });

  const gallery: ProductImageGroup[] = (
    Object.entries(galleryMap) as [ProductColor, string[]][]
  ).map(([color, images]) => ({
    color,
    images,
  }));

  const quantity = calculateTotalQuantity(stock);

  const payload: Record<string, unknown> = {
    ...rest,
    slug,
    stock,
    quantity,
    gallery,
    updatedAt: serverTimestamp(),
  };

  Object.keys(payload).forEach((key) => {
    if (payload[key] === undefined) delete payload[key];
  });

  await updateDoc(doc(db, "products", id), payload);
}

/**
 * Exclui o produto do Firestore. As imagens ficam no Cloudinary (não são
 * apagadas automaticamente) — isso não gera custo relevante no plano
 * gratuito, só ocupa espaço da sua cota de armazenamento.
 */
export async function deleteProduct(id: string): Promise<void> {
  await deleteDoc(doc(db, "products", id));
}
