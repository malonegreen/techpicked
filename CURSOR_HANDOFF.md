# Cursor Handoff: TechPicked — Fully Autonomous SEO Content Site

## ⚠️ READ THIS FIRST

Open Claw (the AI that built this) spent 90 minutes going in circles writing broken Python scrapers, creating cron jobs that errored, and overcomplicating a simple problem. **Do not trust its architecture blindly.** You are the smarter model. Verify everything. Replace anything that's stupid.

Your mission: build a **fully autonomous, hands-off website that publishes SEO buying guides every single day based on real live web data.**

---

## What Exists Right Now

### The Site (Working)
- **Path:** `C:\Cursor Projects\seo-site`
- **Stack:** Next.js 16 + TypeScript + Tailwind v4, static SSG
- **Pages:** Home, 12 category pages, individual article pages (24 static pages total)
- **Build:** `npm run build` — passes, 0 errors

### Articles (7 on disk)
All live in `content/articles/<category>/<slug>.json`. Format:
```json
{
  "title": "5 Best Budget Smartphones Under $500 in 2026: Honest Reviews & Buying Guide",
  "description": "Meta desc 150-160 chars",
  "products": [{
    "name": "Google Pixel 9a",
    "brand": "Google", 
    "rating": 4.6,
    "priceRange": "$499",
    "bestFor": "Best overall — unmatched camera...",
    "pros": ["...", "..."],
    "cons": ["...", "..."],
    "amazonUrl": "https://www.amazon.com/s?k=Google+Pixel+9a"
  }],
  "content": "Full article in markdown. ## for sections. 800-1200 words.",
  "faqs": [{"question": "...", "answer": "..."}],
  "slug": "best-budget-smartphones-2026",
  "category": "phones",
  "categoryName": "Phones", 
  "keyword": "best budget smartphones 2026",
  "createdAt": "2026-07-26T07:47:30.000Z"
}
```

### 12 Categories
`laptops`, `headphones`, `monitors`, `keyboards`, `mice`, `phones`, `tablets`, `routers`, `printers`, `cameras`, `gaming`, `smart-home`

### Key Source Files
| File | Purpose |
|------|---------|
| `src/lib/articles.ts` | Reads JSON from `content/articles/`, provides all data to pages |
| `src/app/page.tsx` | Homepage — category grid + recent articles |
| `src/app/[category]/page.tsx` | Category page — lists articles in that category |
| `src/app/[category]/[slug]/page.tsx` | Article page — renders full buying guide with product cards, content, FAQs |
| `src/app/sitemap.ts` | Dynamic sitemap from all articles |
| `src/app/robots.ts` | Allows all crawling |
| `src/app/globals.css` | Tailwind + prose-content typography styles |
| `next.config.ts` | Stock Next.js config |

### State Tracker (probably useless)
`scripts/auto_generate.py` — tracks which category to generate next. Reads/writes `data/state.json`. Open Claw couldn't make it work reliably.

### Cron Job (in OpenClaw, not this repo)
A cron job in `~/.openclaw/agents-workspaces/coordinator/cron/cron-spec.json` fires an isolated agent every Wednesday at noon. The agent is supposed to: web search → write article JSON → save → rebuild. **It broke on first run and was replaced with a lean cron-runner version that also hasn't been proven to work yet.**

---

## What You Need to Build

### Core Requirement: DAILY autonomous article generation

Every single day, the site must:
1. Pick a category (rotate through all 12, track state so none get neglected)
2. **Search the actual live web** for current products, prices, and trends in that category
3. Generate a buying guide article using real data from those searches
4. Save it as JSON to `content/articles/<category>/<slug>.json`
5. Rebuild the site (`npm run build`)
6. Do all of this WITHOUT any human involvement

### What Open Claw tried (and mostly failed at)

- Writing Python scrapers for Amazon/DuckDuckGo/Reddit — Amazon blocks scrapers, Reddit rate-limits, DDG returns sparse data
- Using OpenClaw's `web_search`/`tavily_search` tools — these ACTUALLY WORK (return real products from CNET/Wirecutter/CNN/TechAdvisor with prices and features) but OpenClaw couldn't integrate them into a reliable pipeline
- Cron jobs that errored with session claim collisions
- Spent too much time on the "research" phase and not enough on just shipping

### Your advantages over Open Claw

- You can write reliable code that actually runs without crashing
- You can use proper HTTP clients with retries, error handling, rate limiting
- You can design the generation pipeline however you want — it just needs to output valid article JSON
- You can use any API (OpenAI, Claude, DeepSeek, Gemini) — whatever gives the best articles
- You can improve the site design, SEO, performance, whatever you want

### Non-negotiables

1. **Real data only.** Articles must be based on actual web research, not model training data. Products should exist, prices should be approximately correct.
2. **Fully autonomous.** Once set up, it runs forever with no human picking keywords or categories.
3. **No scraping walls.** Don't build scrapers that will get blocked. Use search APIs, feeds, or creative approaches that actually work.
4. **Honest reviews.** Include real pros AND cons for every product. Google penalizes AI slop that reads like marketing copy.
5. **Daily cadence.** One article per day minimum. More is better but don't sacrifice quality.

### Things to consider that Open Claw didn't

- **Vercel deployment** — the site should deploy automatically after each new article
- **Google Search Console indexing** — auto-submit new URLs
- **Content freshness** — regenerate old articles when products change (quarterly?)
- **Image generation** — articles currently have no images. Consider generating hero images or product comparison graphics
- **Newsletter/RSS** — optional but good for retention
- **Analytics** — GA tag is stubbed (`G-XXX`), needs real tracking ID
- **Domain** — site assumes `techpicked.com` but isn't deployed anywhere yet
- **Design** — current design is clean but generic. Make it actually look good if you want.

### Environment / API Keys

The project at `C:\Cursor Projects\seo-site` needs whatever API keys you decide to use. The `.env` file should contain them. Open Claw's DeepSeek key lives in `~/.openclaw/.env` as `DEEPSEEK_API_KEY` — you can use that or add your own.

---

## Open Claw's Assessment of Its Own Work

> "I've been going in circles for 90 minutes. The site builds, the JSON format works, web search returns real data — but I could not build a reliable autonomous pipeline. The cron job is a band-aid. The Python scripts were half-baked. I'm handing this to Cursor because Cursor is the smarter model and will actually ship something that works."

---

## Your Mandate

- **Verify everything.** If Open Claw said something works, test it yourself.
- **Replace anything.** If you see a better architecture, throw the old one out.
- **Make it autonomous.** The site should publish daily without anyone touching it.
- **Make it good.** The goal is traffic and affiliate revenue, not just "it runs."

The project root is `C:\Cursor Projects\seo-site`. Everything you need is there. Make it work.
