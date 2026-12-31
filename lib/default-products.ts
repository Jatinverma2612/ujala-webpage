export type ProductStatus = "active" | "draft";

export interface ShowcaseProduct {
  id: string;
  title: string;
  category: string;
  shortDescription: string;
  image: string;
  status: ProductStatus;
  order: number;
}

export const PRODUCT_CATEGORIES = [
  "Monoblock Pumps",
  "Submersible Pumps",
  "Centrifugal Pumps",
  "Industrial Pumps",
  "Self-Priming & Jet Pumps",
  "Motors",
  "Other",
] as const;

export const DEFAULT_PRODUCTS: Omit<ShowcaseProduct, "id">[] = [
  {
    title: "Monoblock Pumps",
    category: "Monoblock Pumps",
    shortDescription: "Reliable and efficient for everyday water needs.",
    image: "/images/product-monoblock.jpg",
    status: "active",
    order: 1,
  },
  {
    title: "Submersible Pumps",
    category: "Submersible Pumps",
    shortDescription: "Powerful performance for deep water applications.",
    image: "/images/product-submersible.jpg",
    status: "active",
    order: 2,
  },
  {
    title: "Centrifugal Pumps",
    category: "Centrifugal Pumps",
    shortDescription: "High efficiency for industrial and commercial use.",
    image: "/images/product-centrifugal.jpg",
    status: "active",
    order: 3,
  },
  {
    title: "Industrial Pumps",
    category: "Industrial Pumps",
    shortDescription: "Engineered for heavy-duty operations.",
    image: "/images/product-industrial.jpg",
    status: "active",
    order: 4,
  },
  {
    title: "Self-Priming Pumps",
    category: "Self-Priming & Jet Pumps",
    shortDescription: "Fast suction for domestic and residential supply.",
    image: "/images/product-monoblock.jpg",
    status: "active",
    order: 5,
  },
  {
    title: "Openwell Submersible Pumps",
    category: "Submersible Pumps",
    shortDescription: "Silent underwater operation for open wells.",
    image: "/images/product-submersible.jpg",
    status: "active",
    order: 6,
  },
  {
    title: "Borewell Submersible (V3–V8)",
    category: "Submersible Pumps",
    shortDescription: "High-head multistage pumping for deep borewells.",
    image: "/images/product-submersible.jpg",
    status: "active",
    order: 7,
  },
  {
    title: "Shallow Jet Pumps",
    category: "Self-Priming & Jet Pumps",
    shortDescription: "High-suction performance for shallow water lines.",
    image: "/images/product-monoblock.jpg",
    status: "active",
    order: 8,
  },
  {
    title: "Pressure Booster Pumps",
    category: "Centrifugal Pumps",
    shortDescription: "Consistent water pressure for modern buildings.",
    image: "/images/product-centrifugal.jpg",
    status: "active",
    order: 9,
  },
  {
    title: "Mixed Flow Pumps",
    category: "Submersible Pumps",
    shortDescription: "High-discharge water flow for field irrigation.",
    image: "/images/product-submersible.jpg",
    status: "active",
    order: 10,
  },
  {
    title: "Vertical Multistage Pumps",
    category: "Industrial Pumps",
    shortDescription: "Compact high-pressure pumping for tall towers.",
    image: "/images/product-industrial.jpg",
    status: "active",
    order: 11,
  },
  {
    title: "Drainage & Dewatering Pumps",
    category: "Industrial Pumps",
    shortDescription: "Rugged solids handling for wastewater transfer.",
    image: "/images/product-industrial.jpg",
    status: "active",
    order: 12,
  },
  {
    title: "Single-Phase Induction Motors",
    category: "Motors",
    shortDescription: "Durable cast-iron motors for domestic use.",
    image: "/images/product-monoblock.jpg",
    status: "active",
    order: 13,
  },
  {
    title: "Three-Phase Induction Motors",
    category: "Motors",
    shortDescription: "Heavy-duty motors built for continuous operation.",
    image: "/images/product-centrifugal.jpg",
    status: "active",
    order: 14,
  },
  {
    title: "High-Flow Agricultural Pumps",
    category: "Centrifugal Pumps",
    shortDescription: "Built for dependable agricultural irrigation.",
    image: "/images/product-centrifugal.jpg",
    status: "active",
    order: 15,
  },
];
