import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { marked } from "marked";
import { getArticle, getArticlesByCategory, getCategories } from "@/lib/articles";

marked.setOptions({ gfm: true, breaks: true });

function renderMarkdown(md: string): string {
  return marked.parse(md, { async: false }) as string;
}

export async function generateStaticParams() {
  const categories = await getCategories();
  const params: { category: string; slug: string }[] = [];
  for (const cat of categories) {
    const articles = await getArticlesByCategory(cat.slug);
    for (const article of articles) {
      params.push({ category: cat.slug, slug: article.slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;
  const article = await getArticle(category, slug);
  if (!article) return {};
  return {
    title: `${article.title} | TechPicked`,
    description: article.description,
    alternates: { canonical: `/${category}/${slug}` },
    openGraph: article.heroImage
      ? { images: [{ url: article.heroImage }] }
      : undefined,
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;
  const article = await getArticle(category, slug);
  if (!article) notFound();

  const categories = await getCategories();
  const related = (await getArticlesByCategory(category))
    .filter((a) => a.slug !== slug)
    .slice(0, 3);

  const contentHtml = renderMarkdown(article.content);

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <nav className="border-b border-gray-100 sticky top-0 z-50 bg-white/90 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="font-bold text-xl tracking-tight">
            TechPicked
          </Link>
          <div className="flex items-center gap-6 text-sm">
            {categories.slice(0, 5).map((c) => (
              <Link
                key={c.slug}
                href={`/${c.slug}`}
                className="text-gray-500 hover:text-gray-900 transition"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </nav>

      <article className="max-w-3xl mx-auto px-6 py-12">
        <nav className="text-sm text-gray-400 mb-6">
          <Link href="/" className="hover:text-gray-600">
            Home
          </Link>
          {" / "}
          <Link href={`/${category}`} className="hover:text-gray-600">
            {article.categoryName}
          </Link>
        </nav>

        <span className="text-xs font-medium text-blue-600 uppercase tracking-wide">
          {article.categoryName}
        </span>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight mt-2 mb-4">
          {article.title}
        </h1>
        <p className="text-lg text-gray-500 mb-8">{article.description}</p>

        {article.heroImage && (
          <div className="relative w-full aspect-[16/9] mb-10 overflow-hidden rounded-2xl bg-gray-100">
            <Image
              src={article.heroImage}
              alt=""
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 768px"
              priority
            />
          </div>
        )}

        {article.products && article.products.length > 0 && (
          <div className="space-y-4 mb-10">
            <h2 className="text-2xl font-bold">Top Picks</h2>
            {article.products.map((product, i) => (
              <div
                key={i}
                className="border border-gray-200 rounded-2xl p-6 hover:shadow-md transition"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-lg">{product.name}</h3>
                    <p className="text-sm text-gray-400">
                      {product.brand} · {product.priceRange}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 bg-blue-50 text-blue-700 px-3 py-1 rounded-lg text-sm font-semibold">
                    ★ {product.rating}
                  </div>
                </div>
                {product.bestFor && (
                  <p className="text-sm text-blue-600 font-medium mb-3">
                    Best for: {product.bestFor}
                  </p>
                )}
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-semibold text-green-600 uppercase mb-1">
                      Pros
                    </p>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {product.pros.map((pro, j) => (
                        <li key={j}>✓ {pro}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-red-500 uppercase mb-1">
                      Cons
                    </p>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {product.cons.map((con, j) => (
                        <li key={j}>✗ {con}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                {product.amazonUrl && (
                  <a
                    href={product.amazonUrl}
                    target="_blank"
                    rel="nofollow sponsored noopener"
                    className="inline-block mt-4 bg-yellow-400 hover:bg-yellow-300 text-gray-900 text-sm font-semibold px-4 py-2 rounded-lg transition"
                  >
                    Check Price on Amazon →
                  </a>
                )}
              </div>
            ))}
          </div>
        )}

        <div
          className="prose-content"
          dangerouslySetInnerHTML={{ __html: contentHtml }}
        />

        {article.faqs && article.faqs.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold mb-4">Frequently Asked Questions</h2>
            <div className="space-y-4">
              {article.faqs.map((faq, i) => (
                <div key={i} className="border-b border-gray-100 pb-4">
                  <h3 className="font-semibold mb-1">{faq.question}</h3>
                  <p className="text-gray-600 text-sm">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="text-xs text-gray-400 mt-12 pt-6 border-t border-gray-100">
          As an Amazon Associate, TechPicked earns from qualifying purchases.
          Prices and availability are accurate as of the date/time indicated and
          are subject to change.
        </p>
      </article>

      {related.length > 0 && (
        <section className="max-w-3xl mx-auto px-6 pb-16">
          <h2 className="text-xl font-bold mb-4">Related Guides</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {related.map((a) => (
              <Link
                key={a.slug}
                href={`/${a.category}/${a.slug}`}
                className="group block"
              >
                <div className="border border-gray-200 rounded-xl p-4 h-full group-hover:border-blue-300 transition">
                  <h3 className="font-medium text-sm group-hover:text-blue-600 transition">
                    {a.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
