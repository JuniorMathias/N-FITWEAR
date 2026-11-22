import type {
  Product,
  ProductColor,
} from "./product";

export interface CartItem {
  product: Product;
  color: ProductColor;
  size: string | null;
  price: number;
  quantity: number;
}