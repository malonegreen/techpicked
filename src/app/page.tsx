import Link from "next/link";
import { getCategories, getRecentArticles, getArticleCount } from "@/lib/articles";

export default async function Home() {
  const categories = await getCategories();
  const recent = await getRecentArticles(6);
  const total = await getArticleCount();

  return (
    <div className="min-h-screen bg-white text-gray-900">
      {/* Nav */}
      <nav className="border-b border-gray-100 sticky top-0 z-50 bg-white/90 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="font-bold text-xl tracking-tight">
            TechPicked
          </Link>
          <div className="flex items-center gap-6 text-sm">
            {categories.slice(0, 5).map((cat) => (
              <Link key={cat.slug} href={`/${cat.slug}`} className="text-gray-500 hover:text-gray-900 transition">
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 pt-20 pb-12 text-center">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
          Find the right tech,
          <br />
          <span className="text-blue-600">without the research rabbit hole.</span>
        </h1>
        <p className="text-lg text-gray-500 max-w-xl mx-auto">
          In-depth comparisons and buying guides for {total}+ products. We do the research so you don't have to.
        </p>
      </section>

      {/* Category Cards */}
      <section className="max-w-6xl mx-auto px-6 pb-12">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/${cat.slug}`}
              className="group border border-gray-200 rounded-2xl p-6 hover:border-blue-300 hover:shadow-md transition"
            >
              <h3 className="font-semibold mb-1 group-hover:text-blue-600 transition">{cat.name}</h3>
              <p className="text-sm text-gray-400">{cat.count} guides</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent Articles */}
      {recent.length > 0 && (
        <section className="max-w-6xl mx-auto px-6 pb-20">
          <h2 className="text-2xl font-bold mb-6">Latest Guides</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recent.map((article) => (
              <Link
                key={article.slug}
                href={`/${article.category}/${article.slug}`}
                className="group block"
              >
                <div className="border border-gray-200 rounded-2xl p-6 h-full group-hover:border-blue-300 group-hover:shadow-md transition">
                  <span className="text-xs font-medium text-blue-600 uppercase tracking-wide">
                    {article.categoryName}
                  </span>
                  <h3 className="font-semibold text-lg mt-2 mb-2 group-hover:text-blue-600 transition">
                    {article.title}
                  </h3>
                  <p className="text-sm text-gray-500 line-clamp-2">{article.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {recent.length === 0 && (
        <section className="max-w-4xl mx-auto px-6 pb-20 text-center">
          <div className="bg-gray-50 rounded-2xl p-12">
            <h2 className="text-xl font-semibold mb-2">No articles yet</h2>
            <p className="text-gray-500 mb-4">
              Run the content pipeline to generate your first article.
            </p>
            <code className="text-sm bg-gray-900 text-green-400 px-4 py-2 rounded-lg">
              npm run generate
            </code>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8">
        <div className="max-w-6xl mx-auto px-6 text-center text-sm text-gray-400">
          TechPicked — As an Amazon Associate we earn from qualifying purchases.
        </div>
      </footer>
    </div>
  );
}
