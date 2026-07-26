import fs from "fs";
import path from "path";
import { CATEGORIES } from "./categories";

export interface Article {
  slug: string;
  title: string;
  description: string;
  category: string;
  categoryName: string;
  content: string;
  keyword: string;
  createdAt: string;
  products?: Product[];
  faqs?: FAQ[];
  heroImage?: string;
}

export interface Product {
  name: string;
  brand: string;
  rating: number;
  pros: string[];
  cons: string[];
  priceRange: string;
  amazonAsin?: string;
  amazonUrl?: string;
  image?: string;
  bestFor?: string;
}

export interface FAQ {
  question: string;
  answer: string;
}

export interface Category {
  slug: string;
  name: string;
  description: string;
  count: number;
}

const ARTICLES_DIR = path.join(process.cwd(), "content", "articles");

function ensureDir() {
  if (!fs.existsSync(ARTICLES_DIR)) {
    fs.mkdirSync(ARTICLES_DIR, { recursive: true });
  }
}

function readArticleFile(filePath: string): Article | null {
  try {
    const raw = fs.readFileSync(filePath, "utf-8");
    const data = JSON.parse(raw);
    return data as Article;
  } catch {
    return null;
  }
}

function getAllArticleFiles(): string[] {
  ensureDir();
  const categories = fs.readdirSync(ARTICLES_DIR);
  const files: string[] = [];
  for (const cat of categories) {
    const catDir = path.join(ARTICLES_DIR, cat);
    if (fs.statSync(catDir).isDirectory()) {
      const articleFiles = fs
        .readdirSync(catDir)
        .filter((f) => f.endsWith(".json"))
        .map((f) => path.join(catDir, f));
      files.push(...articleFiles);
    }
  }
  return files;
}

export async function getArticle(category: string, slug: string): Promise<Article | null> {
  const filePath = path.join(ARTICLES_DIR, category, `${slug}.json`);
  return readArticleFile(filePath);
}

export async function getRecentArticles(limit = 6): Promise<Article[]> {
  const files = getAllArticleFiles();
  const articles = files
    .map((f) => readArticleFile(f))
    .filter((a): a is Article => a !== null)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);
  return articles;
}

export async function getArticlesByCategory(categorySlug: string): Promise<Article[]> {
  const catDir = path.join(ARTICLES_DIR, categorySlug);
  if (!fs.existsSync(catDir)) return [];
  const files = fs
    .readdirSync(catDir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => path.join(catDir, f));
  return files
    .map((f) => readArticleFile(f))
    .filter((a): a is Article => a !== null)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getCategories(): Promise<Category[]> {
  const categories: Category[] = [];
  for (const cat of CATEGORIES) {
    const articles = await getArticlesByCategory(cat.slug);
    categories.push({ ...cat, count: articles.length });
  }
  return categories;
}

export async function getArticleCount(): Promise<number> {
  return getAllArticleFiles().length;
}

export async function getAllArticles(): Promise<Article[]> {
  const files = getAllArticleFiles();
  return files
    .map((f) => readArticleFile(f))
    .filter((a): a is Article => a !== null)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}
