import fs from "fs";
import path from "path";
import { CATEGORIES } from "../../src/lib/categories";
import { ARTICLES_DIR, DATA_DIR, STATE_FILE } from "./env";

export interface PipelineState {
  lastCategory: string;
  articleCount: number;
  categories: Record<string, number>;
  lastRun: string;
  lastSlug?: string;
  lastKeyword?: string;
}

function countArticlesOnDisk(categorySlug: string): number {
  const catDir = path.join(ARTICLES_DIR, categorySlug);
  if (!fs.existsSync(catDir)) return 0;
  return fs.readdirSync(catDir).filter((f) => f.endsWith(".json")).length;
}

export function recomputeCategoryCounts(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const cat of CATEGORIES) {
    counts[cat.slug] = countArticlesOnDisk(cat.slug);
  }
  return counts;
}

export function getState(): PipelineState {
  let state: PipelineState = {
    lastCategory: "",
    articleCount: 0,
    categories: {},
    lastRun: "",
  };

  if (fs.existsSync(STATE_FILE)) {
    try {
      state = { ...state, ...JSON.parse(fs.readFileSync(STATE_FILE, "utf-8")) };
    } catch {
      // corrupt state — rebuild from disk
    }
  }

  state.categories = recomputeCategoryCounts();
  state.articleCount = Object.values(state.categories).reduce((a, b) => a + b, 0);
  return state;
}

export function saveState(state: PipelineState): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2) + "\n", "utf-8");
}

/** Pick the category with the fewest articles, skipping the last-run category when possible. */
export function pickNextCategory(): { slug: string; name: string; count: number } {
  const state = getState();
  const last = state.lastCategory;
  const counts = recomputeCategoryCounts();

  let bestSlug = CATEGORIES[0].slug;
  let bestCount = Number.POSITIVE_INFINITY;

  for (const cat of CATEGORIES) {
    const count = counts[cat.slug] ?? 0;
    if (cat.slug === last && CATEGORIES.length > 1) continue;
    if (count < bestCount) {
      bestCount = count;
      bestSlug = cat.slug;
    }
  }

  // If everything was skipped (only one category), fall back
  if (bestCount === Number.POSITIVE_INFINITY) {
    bestSlug = CATEGORIES[0].slug;
    bestCount = counts[bestSlug] ?? 0;
  }

  const meta = CATEGORIES.find((c) => c.slug === bestSlug)!;
  return { slug: meta.slug, name: meta.name, count: bestCount };
}

export function listExistingSlugs(categorySlug: string): Set<string> {
  const catDir = path.join(ARTICLES_DIR, categorySlug);
  const slugs = new Set<string>();
  if (!fs.existsSync(catDir)) return slugs;
  for (const file of fs.readdirSync(catDir)) {
    if (file.endsWith(".json")) slugs.add(file.replace(/\.json$/, ""));
  }
  return slugs;
}

export function listAllExistingSlugs(): Set<string> {
  const slugs = new Set<string>();
  if (!fs.existsSync(ARTICLES_DIR)) return slugs;
  for (const cat of fs.readdirSync(ARTICLES_DIR)) {
    const catDir = path.join(ARTICLES_DIR, cat);
    if (!fs.statSync(catDir).isDirectory()) continue;
    for (const file of fs.readdirSync(catDir)) {
      if (file.endsWith(".json")) slugs.add(file.replace(/\.json$/, ""));
    }
  }
  return slugs;
}

export function writeArticleFile(category: string, slug: string, data: unknown): string {
  const dir = path.join(ARTICLES_DIR, category);
  fs.mkdirSync(dir, { recursive: true });
  const filePath = path.join(dir, `${slug}.json`);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n", "utf-8");
  return filePath;
}
