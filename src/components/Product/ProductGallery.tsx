import { useEffect, useState } from "react";
import type { Product, ProductColor } from "../../types/product";

interface Props {
  product: Product;
  selectedColor: ProductColor;
}

export function ProductGallery({
  product,
  selectedColor,
}: Props) {
  const gallery = product.gallery.find(
    (item) => item.color === selectedColor
  );

  const [selectedImage, setSelectedImage] =
    useState<string>("");

  useEffect(() => {
    if (gallery?.images?.length) {
      setSelectedImage(gallery.images[0]);
    }
  }, [gallery]);

  return (
    <div className="flex gap-4">
      <div className="flex flex-col gap-4 w-24">
        {gallery?.images.map((image) => (
          <button
            key={image}
            onClick={() => setSelectedImage(image)}
          >
            <img
              src={image}
              className={`w-full rounded-lg border cursor-pointer ${
                selectedImage === image
                  ? "border-primary"
                  : "border-transparent"
              }`}
            />
          </button>
        ))}
      </div>

      <div className="flex-1">
        <img
          src={selectedImage}
          alt={product.name}
          className="w-full rounded-lg object-cover"
        />
      </div>
    </div>
  );
}