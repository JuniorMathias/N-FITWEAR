export type ProductColor = string; // ex: "blue" | "brown" | "pink" | "yellow" | qualquer cor custom

export type ProductCategory = string; // ex: "conjunto" | "macaquinho" | "cropped" | custom

export interface ProductImageGroup {
  color: ProductColor;
  images: string[]; // URLs do Firebase Storage
}

export interface BestSellerConfigItem {
  color: ProductColor;
  imageIndex: number;
}

export interface ProductSale {
  active: boolean;
  percentage: number;
  progressive: boolean;
}

/**
 * Estoque detalhado: quantidade por cor + tamanho.
 * Ex: { blue: { M: 3, G: 5 }, brown: { M: 0, G: 2 } }
 */
export type ProductStock = Partial<
  Record<ProductColor, Record<string, number>>
>;

export interface Product {
  id?: string; // id do documento no Firestore (gerado automaticamente)
  slug: string;
  name: string;
  category: ProductCategory;

  price: number;

  sizes: string[];
  colors: ProductColor[];

  featured: boolean;

  /** quantidade total (soma de todo o estoque) — calculada automaticamente */
  quantity: number;

  /** estoque detalhado por cor e tamanho */
  stock: ProductStock;

  gallery: ProductImageGroup[];

  bestSellerConfig?: BestSellerConfigItem[];

  sale: ProductSale;

  createdAt?: unknown;
  updatedAt?: unknown;
}
