import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticlesByCategory, getCategories } from "@/lib/articles";

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((cat) => ({ category: cat.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }) {
  const { category: catSlug } = await params;
  const categories = await getCategories();
  const cat = categories.find((c) => c.slug === catSlug);
  if (!cat) return {};
  return {
    title: `${cat.name} — Buying Guides & Comparisons | TechPicked`,
    description: cat.description,
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category: catSlug } = await params;
  const categories = await getCategories();
  const cat = categories.find((c) => c.slug === catSlug);
  if (!cat) notFound();

  const articles = await getArticlesByCategory(catSlug);

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <nav className="border-b border-gray-100 sticky top-0 z-50 bg-white/90 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="font-bold text-xl tracking-tight">TechPicked</Link>
          <div className="flex items-center gap-6 text-sm">
            {categories.slice(0, 5).map((c) => (
              <Link key={c.slug} href={`/${c.slug}`} className={`transition ${c.slug === catSlug ? "text-blue-600 font-medium" : "text-gray-500 hover:text-gray-900"}`}>
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-2">{cat.name}</h1>
        <p className="text-gray-500 mb-8">{cat.description}</p>

        {articles.length === 0 ? (
          <div className="bg-gray-50 rounded-2xl p-12 text-center">
            <p className="text-gray-400">No guides in this category yet. Run the content pipeline to populate.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article) => (
              <Link key={article.slug} href={`/${article.category}/${article.slug}`} className="group block">
                <div className="border border-gray-200 rounded-2xl p-6 h-full group-hover:border-blue-300 group-hover:shadow-md transition">
                  <h3 className="font-semibold text-lg mb-2 group-hover:text-blue-600 transition">{article.title}</h3>
                  <p className="text-sm text-gray-500 line-clamp-2">{article.description}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
