import type {
  Product,
  ProductColor,
  ProductImageGroup,
} from "../types/product";

const images = import.meta.glob(
  "../assets/**/*.{jpg,jpeg,png,webp}",
  {
    eager: true,
    import: "default",
  }
);

const DEFAULT_COLORS: ProductColor[] = [
  "blue",
  "brown",
  "pink",
  "yellow",
];

const DEFAULT_SIZES = ["M", "G"];

function getImagesByFolder(
  productFolder: string,
  color: ProductColor
): string[] {
  return Object.entries(images)
    .filter(([path]) =>
      path.includes(
        `${productFolder}/${color}`
      )
    )
    .map(([, image]) => image as string)
    .sort();
}

function createGallery(
  productFolder: string,
  colors: ProductColor[]
): ProductImageGroup[] {
  return colors.map((color) => ({
    color,
    images: getImagesByFolder(
      productFolder,
      color
    ),
  }));
}

export const products: Product[] = [
  {
    id: 1,
    slug: "conjunto-eleveduo",
    name: "Conjunto Eleve Duo",
    category: "conjunto",

    price: 130.00,

    sizes: DEFAULT_SIZES,

    colors: DEFAULT_COLORS,

    featured: true,

    quantity: 2,

    gallery: createGallery(
      "conjunto-eleveduo",
      DEFAULT_COLORS
    ),
    bestSellerConfig: [
      {
        color: "yellow",
        imageIndex: 2,
      },
      {
        color: "brown",
        imageIndex: 0,
      },
    ],
    sale: {
      active: false,
      percentage: 0,
      progressive: true,
    },
  },

  {
    id: 2,
    slug: "conjunto-nf-aura",
    name: "Conjunto NF Aura",
    category: "conjunto",

    price: 99.99,

    sizes: DEFAULT_SIZES,

    colors: DEFAULT_COLORS,

    featured: true,
    quantity: 2,

    gallery: createGallery(
      "conjunto-nf-aura",
      DEFAULT_COLORS
    ),
    sale: {
      active: false,
      percentage: 0,
      progressive: true,
    },
  },

  {
    id: 3,
    slug: "macaquinho-alure",
    name: "Macaquinho Alure",
    category: "macaquinho",

    price: 125.00,

    sizes: DEFAULT_SIZES,

    colors: DEFAULT_COLORS,

    featured: true,
    quantity: 2,

    gallery: createGallery(
      "macaquinho-alure",
      DEFAULT_COLORS
    ),
    sale: {
      active: false,
      percentage: 0,
      progressive: true,
    },
  },

  {
    id: 4,
    slug: "macaquinho-muse",
    name: "Macaquinho Muse",
    category: "macaquinho",

    price: 120.0,

    sizes: DEFAULT_SIZES,

    colors: DEFAULT_COLORS,

    featured: false,
    quantity: 2,

    gallery: createGallery(
      "macaquinho-muse",
      DEFAULT_COLORS
    ),
    bestSellerConfig: [
      {
        color: "blue",
        imageIndex: 3,
      },
      {
        color: "yellow",
        imageIndex: 0,
      },
    ],
    sale: {
      active: false,
      percentage: 0,
      progressive: false,
    },
  },

  {
    id: 5,
    slug: "cropped-aura-long",
    name: "Cropped Aura Long",
    category: "cropped",

    price: 79.90,

    sizes: DEFAULT_SIZES,

    colors: DEFAULT_COLORS,

    featured: false,
    quantity: 2,

    gallery: createGallery(
      "cropped-aura-long",
      DEFAULT_COLORS
    ),
    sale: {
      active: false,
      percentage: 0,
      progressive: false,
    },
  },
];

export const bestSellers = products.filter(
  (product) => product.featured
);

export const getProductBySlug = (
  slug: string
) =>
  products.find(
    (product) => product.slug === slug
  );

export const getProductsByCategory = (
  category: Product["category"]
) =>
  products.filter(
    (product) =>
      product.category === category
  );