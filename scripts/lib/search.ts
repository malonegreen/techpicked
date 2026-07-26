import { optionalEnv, requireEnv } from "./env";

export interface SearchResult {
  title: string;
  url: string;
  content: string;
  score?: number;
}

export interface ResearchBundle {
  query: string;
  results: SearchResult[];
  source: "tavily" | "brave";
  researchedAt: string;
}

async function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

async function fetchWithRetry(
  url: string,
  init: RequestInit,
  attempts = 3
): Promise<Response> {
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 30_000);
      const res = await fetch(url, { ...init, signal: controller.signal });
      clearTimeout(timeout);
      if (res.status === 429 || res.status >= 500) {
        await sleep(1000 * (i + 1));
        lastError = new Error(`HTTP ${res.status}`);
        continue;
      }
      return res;
    } catch (err) {
      lastError = err;
      await sleep(1000 * (i + 1));
    }
  }
  throw lastError instanceof Error ? lastError : new Error(String(lastError));
}

async function searchTavily(query: string): Promise<SearchResult[]> {
  const apiKey = requireEnv("TAVILY_API_KEY");
  const res = await fetchWithRetry("https://api.tavily.com/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      api_key: apiKey,
      query,
      search_depth: "advanced",
      include_answer: false,
      include_raw_content: false,
      max_results: 8,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Tavily error ${res.status}: ${body.slice(0, 300)}`);
  }

  const data = (await res.json()) as {
    results?: { title?: string; url?: string; content?: string; score?: number }[];
  };

  return (data.results ?? [])
    .filter((r) => r.title && r.url && r.content)
    .map((r) => ({
      title: r.title!,
      url: r.url!,
      content: r.content!,
      score: r.score,
    }));
}

async function searchBrave(query: string): Promise<SearchResult[]> {
  const apiKey = optionalEnv("BRAVE_API_KEY");
  if (!apiKey) throw new Error("BRAVE_API_KEY not set");

  const url = new URL("https://api.search.brave.com/res/v1/web/search");
  url.searchParams.set("q", query);
  url.searchParams.set("count", "8");

  const res = await fetchWithRetry(url.toString(), {
    method: "GET",
    headers: {
      Accept: "application/json",
      "X-Subscription-Token": apiKey,
    },
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Brave error ${res.status}: ${body.slice(0, 300)}`);
  }

  const data = (await res.json()) as {
    web?: { results?: { title?: string; url?: string; description?: string }[] };
  };

  return (data.web?.results ?? [])
    .filter((r) => r.title && r.url)
    .map((r) => ({
      title: r.title!,
      url: r.url!,
      content: r.description ?? "",
    }));
}

export async function researchTopic(keyword: string): Promise<ResearchBundle> {
  const queries = [
    keyword,
    `${keyword} review comparison prices`,
    `best ${keyword.split(" ").slice(1).join(" ")} buying guide ${new Date().getFullYear()}`,
  ];

  const allResults: SearchResult[] = [];
  let source: "tavily" | "brave" = "tavily";

  try {
    for (const q of queries.slice(0, 2)) {
      const batch = await searchTavily(q);
      allResults.push(...batch);
    }
  } catch (tavilyErr) {
    console.warn("Tavily failed, falling back to Brave:", tavilyErr);
    source = "brave";
    const batch = await searchBrave(queries[0]);
    allResults.push(...batch);
  }

  // Dedupe by URL
  const seen = new Set<string>();
  const results = allResults.filter((r) => {
    if (seen.has(r.url)) return false;
    seen.add(r.url);
    return true;
  });

  if (results.length === 0) {
    throw new Error(`No search results for keyword: ${keyword}`);
  }

  return {
    query: keyword,
    results: results.slice(0, 12),
    source,
    researchedAt: new Date().toISOString(),
  };
}

/** Format research for the LLM prompt. */
export function formatResearchForPrompt(bundle: ResearchBundle): string {
  return bundle.results
    .map(
      (r, i) =>
        `[Source ${i + 1}] ${r.title}\nURL: ${r.url}\n${r.content.slice(0, 1200)}`
    )
    .join("\n\n---\n\n");
}
