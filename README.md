# TechPicked — Programmatic SEO Content Site

Automated tech buying guide site. AI generates comparison articles → Google indexes them → traffic → ad/affiliate revenue.

## What's Built

- ✅ Next.js 16 + TypeScript + Tailwind v4
- ✅ Homepage with category grid + recent articles
- ✅ Dynamic category pages (`/[category]`)
- ✅ Dynamic article pages (`/[category]/[slug]`) with product cards, pros/cons, FAQs
- ✅ JSON-based content (no database needed)
- ✅ Auto sitemap.xml + robots.txt
- ✅ Amazon Associates affiliate links (nofollow sponsored)
- ✅ 4 sample articles (laptops, headphones, monitors, keyboards)
- ✅ Python content pipeline (60 keywords across 12 categories)

## Quick Start

### Run locally
```bash
cd "C:\Cursor Projects\seo-site"
npm run dev
```
Visit http://localhost:3000

### Deploy to Vercel (free)
```bash
npm i -g vercel
cd "C:\Cursor Projects\seo-site"
vercel
```

## The Content Pipeline (the money maker)

```bash
# See all planned keywords
python scripts/generate_content.py --list

# Generate ALL articles (60 keywords across 12 categories)
python scripts/generate_content.py --batch

# Generate specific category
python scripts/generate_content.py --batch --category laptops

# Generate one custom article
python scripts/generate_content.py --custom "best gaming mouse under 50" --category mice

# Check what's been generated
python scripts/generate_content.py --status
```

### Requirements
- Python 3.8+
- `pip install anthropic`
- `ANTHROPIC_API_KEY` env var (get from console.anthropic.com)

### Cost to generate 60 articles
- Claude Sonnet at ~$3/1M input + $15/1M output tokens
- ~2000 tokens per article = ~$0.03 per article
- **60 articles ≈ $1.80 total**
- Revenue: $0.01-$0.50 per pageview from ads + affiliate

## Revenue Model

1. **Amazon Associates** — 1-10% commission on products
2. **Display ads** — Apply for Mediavine/AdThrive after 50k sessions/mo (~$20-50 RPM)
3. **Other affiliates** — Best Buy, Newegg, manufacturer programs

## SEO Strategy
1. Generate articles (run the pipeline)
2. Deploy to Vercel
3. Submit sitemap to Google Search Console
4. Wait 3-6 months for Google to trust the domain
5. Content compounds — more articles = more traffic

## Business Expenses You Can Write Off
- PC hardware, monitors, peripherals
- Internet bill (business %)
- Cursor subscription
- Anthropic API costs
- Domain name + Vercel hosting
- Phone bill (business %)
- Home office (sq footage method)
