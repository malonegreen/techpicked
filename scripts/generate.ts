/**
 * Daily autonomous article generator.
 *
 * Flow: pick category → pick keyword → Tavily research → DeepSeek article →
 * validate → write JSON → update state.json
 *
 * Usage: npm run generate
 * Env: TAVILY_API_KEY, DEEPSEEK_API_KEY (optional BRAVE_API_KEY fallback)
 */

import { generateHeroImage } from "./lib/hero";
import { pickKeyword } from "./lib/keyword";
import { generateArticleFromResearch } from "./lib/llm";
import { researchTopic } from "./lib/search";
import {
  getState,
  pickNextCategory,
  saveState,
  writeArticleFile,
} from "./lib/state";

async function main() {
  console.log("=== TechPicked daily generate ===");

  const category = pickNextCategory();
  const keywordPick = pickKeyword(category.slug);

  console.log(`Category: ${category.name} (${category.slug}) — ${category.count} existing`);
  console.log(`Keyword:  ${keywordPick.keyword}`);
  console.log(`Slug:     ${keywordPick.slug}`);
  console.log(`Angle:    ${keywordPick.angle}`);

  console.log("\nResearching via web search...");
  const research = await researchTopic(keywordPick.keyword);
  console.log(`Got ${research.results.length} sources from ${research.source}`);

  console.log("\nWriting article with DeepSeek...");
  const article = await generateArticleFromResearch({
    keyword: keywordPick.keyword,
    slug: keywordPick.slug,
    category: category.slug,
    categoryName: category.name,
    angle: keywordPick.angle,
    research,
  });

  const heroImage = await generateHeroImage({
    slug: article.slug,
    title: article.title,
    categoryName: category.name,
  });
  if (heroImage) article.heroImage = heroImage;

  const filePath = writeArticleFile(category.slug, article.slug, article);
  console.log(`\nSaved: ${filePath}`);

  const after = getState();
  after.lastCategory = category.slug;
  after.lastSlug = article.slug;
  after.lastKeyword = article.keyword;
  after.lastRun = article.createdAt;
  saveState(after);

  console.log(`Total articles: ${after.articleCount}`);
  console.log("=== Done ===");
  console.log(`ARTICLE_PATH=${filePath}`);
  console.log(`ARTICLE_URL=/${category.slug}/${article.slug}`);
}

main().catch((err) => {
  console.error("Generate failed:", err);
  process.exit(1);
});
