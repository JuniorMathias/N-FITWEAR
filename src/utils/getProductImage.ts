import type { Product, ProductColor } from "../types/product";

export function getProductImage(
  product: Product,
  color?: string,
  imageIndex = 0
) {
  const resolvedColor =
    product.colors.includes(color as any)
      ? (color as ProductColor)
      : product.colors?.[3];

  const gallery =
    product.gallery.find((g) => g.color === resolvedColor) ??
    product.gallery[0];

  return (
    gallery?.images?.[imageIndex] ??
    gallery?.images?.[0] ??
    product.gallery?.[0]?.images?.[0] ??
    ""
  );
}