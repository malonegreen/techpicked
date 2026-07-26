/**
 * Quarterly freshness pass: regenerate articles older than REFRESH_DAYS (default 90).
 * Regenerates one article per run (same as daily generate) to avoid burning API quota.
 *
 * Usage: npm run refresh
 */

import fs from "fs";
import path from "path";
import { ARTICLES_DIR } from "./lib/env";
import { generateArticleFromResearch } from "./lib/llm";
import { researchTopic } from "./lib/search";
import { getState, saveState, writeArticleFile } from "./lib/state";
import { getCategoryMeta } from "../src/lib/categories";

const REFRESH_DAYS = Number(process.env.REFRESH_DAYS || "90");

interface ArticleStub {
  filePath: string;
  slug: string;
  category: string;
  keyword: string;
  createdAt: string;
  title: string;
}

function listAllArticles(): ArticleStub[] {
  const out: ArticleStub[] = [];
  if (!fs.existsSync(ARTICLES_DIR)) return out;
  for (const cat of fs.readdirSync(ARTICLES_DIR)) {
    const dir = path.join(ARTICLES_DIR, cat);
    if (!fs.statSync(dir).isDirectory()) continue;
    for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".json"))) {
      const filePath = path.join(dir, file);
      try {
        const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));
        out.push({
          filePath,
          slug: data.slug,
          category: data.category || cat,
          keyword: data.keyword,
          createdAt: data.createdAt,
          title: data.title,
        });
      } catch {
        // skip corrupt
      }
    }
  }
  return out;
}

async function main() {
  const cutoff = Date.now() - REFRESH_DAYS * 24 * 60 * 60 * 1000;
  const stale = listAllArticles()
    .filter((a) => new Date(a.createdAt).getTime() < cutoff)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  if (stale.length === 0) {
    console.log(`No articles older than ${REFRESH_DAYS} days. Nothing to refresh.`);
    return;
  }

  const target = stale[0];
  const meta = getCategoryMeta(target.category);
  if (!meta) throw new Error(`Unknown category: ${target.category}`);

  console.log(`Refreshing oldest stale article (${stale.length} total stale):`);
  console.log(`  ${target.title}`);
  console.log(`  ${target.category}/${target.slug} (${target.createdAt})`);

  const research = await researchTopic(target.keyword);
  const article = await generateArticleFromResearch({
    keyword: target.keyword,
    slug: target.slug,
    category: target.category,
    categoryName: meta.name,
    angle: "updated buying guide with current prices and products",
    research,
  });

  // Preserve slug/category; bump createdAt to now for freshness signal
  article.createdAt = new Date().toISOString();
  writeArticleFile(target.category, target.slug, article);

  const state = getState();
  state.lastCategory = target.category;
  state.lastSlug = target.slug;
  state.lastKeyword = target.keyword;
  state.lastRun = article.createdAt;
  saveState(state);

  console.log(`Refreshed: content/articles/${target.category}/${target.slug}.json`);
  console.log(`ARTICLE_URL=/${target.category}/${target.slug}`);
}

main().catch((err) => {
  console.error("Refresh failed:", err);
  process.exit(1);
});
