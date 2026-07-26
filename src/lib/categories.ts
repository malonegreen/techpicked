export interface CategoryMeta {
  slug: string;
  name: string;
  description: string;
}

/** Single source of truth for site categories (used by pages + generation pipeline). */
export const CATEGORIES: CategoryMeta[] = [
  { slug: "laptops", name: "Laptops", description: "Find the perfect laptop for any budget" },
  { slug: "headphones", name: "Headphones", description: "From budget buds to audiophile grade" },
  { slug: "monitors", name: "Monitors", description: "Compare displays for work and play" },
  { slug: "keyboards", name: "Keyboards", description: "Mechanical, wireless, and gaming picks" },
  { slug: "mice", name: "Mice", description: "Precision pointing for every hand" },
  { slug: "phones", name: "Phones", description: "Smartphone comparisons and buying guides" },
  { slug: "tablets", name: "Tablets", description: "iPad, Android, and everything between" },
  { slug: "smart-home", name: "Smart Home", description: "Automate your space the right way" },
  { slug: "gaming", name: "Gaming", description: "Consoles, controllers, and accessories" },
  { slug: "routers", name: "Routers", description: "Best Wi-Fi setups for every home" },
  { slug: "printers", name: "Printers", description: "Reliable printing without the headache" },
  { slug: "cameras", name: "Cameras", description: "From vlogging to professional photography" },
];

export function getCategoryMeta(slug: string): CategoryMeta | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}
