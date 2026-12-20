// src/services/bannerService.ts
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebase/config";
import type { HeroBanner } from "../types/banner";
import { uploadToCloudinary } from "./productService";

// Mesmo padrão dos descontos e da barra de avisos: coleção "settings"
const BANNERS_DOC_REF = doc(db, "settings", "banners");

export async function getBanners(): Promise<HeroBanner[]> {
  const snapshot = await getDoc(BANNERS_DOC_REF);

  if (!snapshot.exists()) return [];

  return (snapshot.data().banners ?? []) as HeroBanner[];
}

export async function saveBanners(banners: HeroBanner[]): Promise<void> {
  const clean = banners
    .filter((b) => b.imageDesktop)
    .map((b) => ({
      id: b.id,
      imageDesktop: b.imageDesktop,
      imageMobile: b.imageMobile ?? "",
      alt: b.alt.trim(),
      link: b.link?.trim() ?? "",
      active: b.active,
    }));

  await setDoc(BANNERS_DOC_REF, { banners: clean });
}

export function uploadBannerImage(file: File): Promise<string> {
  return uploadToCloudinary(file, "banners");
}

/**
 * Pede ao Cloudinary uma versão otimizada (formato e qualidade automáticos,
 * largura máxima). URLs de outros serviços voltam sem alteração.
 */
export function optimizedImage(url: string, width: number): string {
  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return url;
  }
  return url.replace("/upload/", `/upload/f_auto,q_auto,c_limit,w_${width}/`);
}
