import { z } from "zod";

const ProductSchema = z.object({
  name: z.string().min(2).max(120),
  brand: z.string().min(1).max(80),
  rating: z.number().min(1).max(5),
  priceRange: z.string().min(1).max(60),
  bestFor: z.string().min(3).max(200).optional(),
  pros: z.array(z.string().min(2)).min(2).max(8),
  cons: z.array(z.string().min(2)).min(1).max(6),
  amazonUrl: z.string().url().optional(),
  amazonAsin: z.string().optional(),
  image: z.string().optional(),
});

const FAQSchema = z.object({
  question: z.string().min(5).max(200),
  answer: z.string().min(20).max(800),
});

export const ArticleSchema = z.object({
  title: z.string().min(20).max(120),
  description: z.string().min(80).max(170),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  category: z.string().min(2),
  categoryName: z.string().min(2),
  keyword: z.string().min(3),
  createdAt: z.string().datetime().or(z.string().min(10)),
  products: z.array(ProductSchema).min(3).max(8),
  content: z.string().min(400).max(20000),
  faqs: z.array(FAQSchema).min(3).max(8),
  heroImage: z.string().optional(),
});

export type ArticleData = z.infer<typeof ArticleSchema>;

/** Ensure content uses ## headings + plain paragraphs (current page renderer). */
export function normalizeContent(content: string): string {
  let text = content.replace(/\r\n/g, "\n").trim();

  // Ensure sections start with ## 
  if (!text.startsWith("## ")) {
    text = "## Introduction\n" + text;
  }

  // Strip common markdown that the simple renderer can't handle well
  text = text
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/^[-*] /gm, "")
    .replace(/^\d+\.\s+/gm, "");

  return text;
}

export function validateArticle(
  data: unknown
): { ok: true; article: ArticleData } | { ok: false; errors: string } {
  const parsed = ArticleSchema.safeParse(data);
  if (!parsed.success) {
    return {
      ok: false,
      errors: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "),
    };
  }

  const article = {
    ...parsed.data,
    content: normalizeContent(parsed.data.content),
  };

  // Re-check content after normalize
  if (!article.content.includes("\n## ") && !article.content.startsWith("## ")) {
    return { ok: false, errors: "content must contain ## section headings" };
  }

  // Ensure amazon URLs for products (fill if missing)
  article.products = article.products.map((p) => ({
    ...p,
    amazonUrl:
      p.amazonUrl ||
      `https://www.amazon.com/s?k=${encodeURIComponent(p.name)}`,
  }));

  return { ok: true, article };
}

export function slugifyKeyword(keyword: string): string {
  return keyword
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}
