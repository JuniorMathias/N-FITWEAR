export type ProductColor =
  | "blue"
  | "brown"
  | "pink"
  | "yellow";

export type ProductCategory =
  | "conjunto"
  | "macaquinho"
  | "cropped";

export interface ProductImageGroup {
  color: ProductColor;
  images: string[];
}

export interface Product {
  id: number;
  slug: string;
  name: string;
  category: ProductCategory;

  price: number;

  sizes: string[];

  colors: ProductColor[];

  quantity: 2,

  gallery: ProductImageGroup[];

  bestSellerConfig?: {
    color: ProductColor;
    imageIndex: number;
  }[];

  sale: {
    active: boolean;
    percentage: number;
    progressive: boolean;
  };

  featured?: boolean;
}