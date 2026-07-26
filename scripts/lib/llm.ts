import { requireEnv } from "./env";
import { formatResearchForPrompt, type ResearchBundle } from "./search";
import { validateArticle, type ArticleData } from "./schema";

const DEEPSEEK_URL = "https://api.deepseek.com/chat/completions";

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

async function chat(
  messages: ChatMessage[],
  opts: { temperature?: number } = {}
): Promise<string> {
  const apiKey = requireEnv("DEEPSEEK_API_KEY");
  const res = await fetch(DEEPSEEK_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: process.env.DEEPSEEK_MODEL?.trim() || "deepseek-v4-flash",
      messages,
      temperature: opts.temperature ?? 0.4,
      response_format: { type: "json_object" },
      max_tokens: 8192,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`DeepSeek error ${res.status}: ${body.slice(0, 400)}`);
  }

  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error("DeepSeek returned empty content");
  return content;
}

function buildSystemPrompt(): string {
  return `You are an expert tech buyer’s guide writer for TechPicked, an honest affiliate review site.

Rules:
- Use ONLY products, prices, and facts supported by the provided research sources. Do not invent products that do not appear in the research.
- Prices should be approximate ranges based on the research (e.g. "$299-$349"). If unsure, use a reasonable range and say so in content.
- Every product MUST have real pros AND real cons — never marketing fluff.
- Write in a clear, direct, slightly opinionated tone. No hype, no "game-changer", no emoji.
- content must be 800-1200 words of plain text with ## Section headings only (no markdown bold/lists/links). Sections should include: Why Trust This Guide, How We Evaluated, product deep-dives or comparison notes, Buying Advice, and The Verdict.
- description: 150-160 characters for SEO meta.
- faqs: 4 practical questions buyers actually ask.
- amazonUrl: use https://www.amazon.com/s?k=PRODUCT+NAME (search URL is fine).
- rating: float 1.0-5.0 based on consensus in research.
- Return a single JSON object matching the schema. No markdown fences.`;
}

function buildUserPrompt(args: {
  keyword: string;
  slug: string;
  category: string;
  categoryName: string;
  angle: string;
  research: ResearchBundle;
}): string {
  const researchText = formatResearchForPrompt(args.research);
  return `Write a buying guide article as JSON.

Target keyword: ${args.keyword}
Angle: ${args.angle}
Required slug: ${args.slug}
Category: ${args.category}
Category name: ${args.categoryName}
createdAt: ${new Date().toISOString()}

JSON schema shape:
{
  "title": string,
  "description": string (150-160 chars),
  "slug": "${args.slug}",
  "category": "${args.category}",
  "categoryName": "${args.categoryName}",
  "keyword": "${args.keyword}",
  "createdAt": ISO datetime string,
  "products": [
    {
      "name": string,
      "brand": string,
      "rating": number,
      "priceRange": string,
      "bestFor": string,
      "pros": string[],
      "cons": string[],
      "amazonUrl": string
    }
  ],
  "content": string (## headings + plain paragraphs),
  "faqs": [{ "question": string, "answer": string }]
}

Include 4-6 products grounded in the research below.

=== LIVE WEB RESEARCH (${args.research.source}, ${args.research.researchedAt}) ===
${researchText}`;
}

export async function generateArticleFromResearch(args: {
  keyword: string;
  slug: string;
  category: string;
  categoryName: string;
  angle: string;
  research: ResearchBundle;
}): Promise<ArticleData> {
  const messages: ChatMessage[] = [
    { role: "system", content: buildSystemPrompt() },
    { role: "user", content: buildUserPrompt(args) },
  ];

  const raw = await chat(messages);
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(`DeepSeek returned non-JSON: ${raw.slice(0, 200)}`);
  }

  // Force required identity fields
  if (parsed && typeof parsed === "object") {
    const obj = parsed as Record<string, unknown>;
    obj.slug = args.slug;
    obj.category = args.category;
    obj.categoryName = args.categoryName;
    obj.keyword = args.keyword;
    if (!obj.createdAt) obj.createdAt = new Date().toISOString();
  }

  let result = validateArticle(parsed);
  if (result.ok) return result.article;

  console.warn("Article failed validation, attempting repair:", result.errors);

  const repairMessages: ChatMessage[] = [
    ...messages,
    { role: "assistant", content: raw },
    {
      role: "user",
      content: `Your JSON failed validation: ${result.errors}\n\nReturn a corrected JSON object only. Keep the same slug "${args.slug}", category "${args.category}", and products grounded in the research.`,
    },
  ];

  const repairedRaw = await chat(repairMessages, { temperature: 0.2 });
  let repaired: unknown;
  try {
    repaired = JSON.parse(repairedRaw);
  } catch {
    throw new Error(`Repair returned non-JSON: ${repairedRaw.slice(0, 200)}`);
  }

  if (repaired && typeof repaired === "object") {
    const obj = repaired as Record<string, unknown>;
    obj.slug = args.slug;
    obj.category = args.category;
    obj.categoryName = args.categoryName;
    obj.keyword = args.keyword;
    if (!obj.createdAt) obj.createdAt = new Date().toISOString();
  }

  result = validateArticle(repaired);
  if (!result.ok) {
    throw new Error(`Article invalid after repair: ${result.errors}`);
  }
  return result.article;
}
