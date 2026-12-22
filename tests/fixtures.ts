import type { Category, Product } from "@/lib/types";

export const categories: Category[] = [
  { slug: "oils", nameHa: "Mai", nameEn: "Oils", sortOrder: 1 },
  { slug: "leaves", nameHa: "Ganye", nameEn: "Leaves", sortOrder: 2 },
];

const base: Product = {
  id: "1", slug: "demo-one", nameHa: "Samfurin Ƙwaya", nameEn: "Sample one", alternateNames: ["kwaya", "demo"], category: "oils",
  descriptionHa: null, descriptionEn: null, image: null, priceNaira: 1000, availability: "available", sellerName: null,
  sellerLocation: null, whatsappNumber: null, ingredients: null, regulatoryStatus: null, featured: false, published: true,
  isDemo: true, dateAdded: "2026-12-01T00:00:00Z",
};

export const products: Product[] = [
  { ...base },
  { ...base, id: "2", slug: "demo-two", nameHa: "Ɗanyen Ganye", nameEn: null, alternateNames: ["danyen ganye"], category: "leaves", priceNaira: 500, featured: true, dateAdded: "2026-12-05T00:00:00Z" },
  { ...base, id: "3", slug: "demo-three", nameHa: "Babu Farashi", nameEn: "No price", alternateNames: [], category: "leaves", priceNaira: null, availability: "enquire", dateAdded: "2026-12-09T00:00:00Z" },
  { ...base, id: "4", slug: "demo-four", nameHa: "Aaa Mai", nameEn: "Alpha oil", alternateNames: [], category: "oils", priceNaira: 3000, availability: "out-of-stock", dateAdded: "2026-11-01T00:00:00Z" },
];
