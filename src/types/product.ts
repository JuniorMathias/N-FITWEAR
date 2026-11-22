export type ProductColor =
  | "preto"
  | "branco"
  | "cinza"
  | "vermelho"
  | "verde"
  | "azul"
  | "amarelo"
  | "laranja"
  | "roxo"
  | "marrom"
  | "bege"
  | "creme"
  | "marinho"
  | "vinho"
  | "oliva"
  | "lilas"
  | "rosa"
  | "fúcsia"
  | "nude"
  | "grafite"
  | "chumbo"
  | "prata"
  | "dourado"
  | "coral"
  | "pessego"
  | "salmao"
  | "terracota"
  | "mostarda"
  | "caramelo"
  | "chocolate"
  | "cafe"
  | "areia"
  | "gelo"
  | "offwhite"
  | "petroleo"
  | "turquesa"
  | "ciano"
  | "verdeagua"
  | "menta"
  | "verdemilitar"
  | "esmeralda"
  | "jade"
  | "azulroyal"
  | "azulbebe"
  | "indigo"
  | "lavanda"
  | "violeta"
  | "magenta"
  | "pink"
  | "framboesa"
  | "grena"
  | "ferrugem"
  | (string & {});

export type ProductStock = Partial<
  Record<ProductColor, Record<string, number>>
>;

export type ProductCategory = "conjunto" | "macaquinho" | "cropped";

export interface ProductImageGroup {
  color: ProductColor;
  images: string[];
}

/** Configuração de qual imagem é destaque (best seller) para cada cor */
export interface BestSellerConfigItem {
  color: ProductColor;
  imageIndex: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;

  titles?: string[];
  subtitles?: string[];

  price: number;
  sizes: string[];
  colors: ProductColor[];
  quantity: number;
  stock: ProductStock;
  gallery: ProductImageGroup[];
  bestSellerConfig?: BestSellerConfigItem[] | null;

  sale: {
    active: boolean;
    percentage: number;
    progressive: boolean;
  };

  featured?: boolean;
}