import type { MetadataRoute } from "next";
import { getAllArticles, getCategories } from "@/lib/articles";
import { getSiteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const entries: MetadataRoute.Sitemap = [];

  entries.push({
    url: baseUrl,
    lastModified: new Date(),
    changeFrequency: "daily",
    priority: 1.0,
  });

  const categories = await getCategories();
  for (const cat of categories) {
    entries.push({
      url: `${baseUrl}/${cat.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  const articles = await getAllArticles();
  for (const article of articles) {
    entries.push({
      url: `${baseUrl}/${article.category}/${article.slug}`,
      lastModified: new Date(article.createdAt),
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }

  return entries;
}
