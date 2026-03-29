import Link from "next/link";
import { getPublishedArticles } from "@/lib/api";
import { formatDate, categoryColor } from "@/lib/utils";
import { Clock, User, Zap } from "lucide-react";

export const revalidate = 60;

export default async function Home() {
  let articles = [];
  try {
    const data = await getPublishedArticles();
    articles = data.articles || [];
  } catch {
    articles = [];
  }

  const featured = articles[0];
  const rest = articles.slice(1);

  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-gray-100 px-6 py-4 flex items-center justify-between sticky top-0 bg-white/90 backdrop-blur z-50">
        <div>
          <span className="text-xl font-black tracking-tight">ZOOFLY</span>
          <span className="text-xl font-black text-green-500">INK</span>
        </div>
        <Link
          href="/workspace/new"
          className="flex items-center gap-2 bg-black text-white text-sm font-bold px-4 py-2 rounded-xl hover:bg-gray-800 transition-colors"
        >
          <Zap className="w-4 h-4" />
          New Article
        </Link>
      </nav>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        {/* Featured Article */}
        {featured && (
          <Link href={`/article/${featured.id}`} className="group block mb-12">
            <div className="rounded-3xl border border-gray-100 p-8 hover:border-gray-300 transition-all hover:shadow-lg">
              <div className="flex items-center gap-3 mb-4">
                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full ${categoryColor(featured.category)}`}
                >
                  {featured.category?.toUpperCase()}
                </span>
                <span className="text-xs text-gray-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" />{" "}
                  {formatDate(featured.published_at)}
                </span>
                <span className="text-xs bg-green-100 text-green-700 font-bold px-2 py-0.5 rounded-full">
                  FEATURED
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-gray-900 leading-tight mb-4 group-hover:text-green-600 transition-colors">
                {featured.headline}
              </h1>
              <p className="text-gray-500 text-base leading-relaxed max-w-3xl mb-4">
                {featured.body_short}
              </p>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-black rounded-full flex items-center justify-center">
                  <User className="w-3 h-3 text-white" />
                </div>
                <span className="text-sm text-gray-500">{featured.author}</span>
              </div>
            </div>
          </Link>
        )}

        {/* Article Grid */}
        {rest.length > 0 && (
          <>
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">
              Latest Stories
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {rest.map((article: any) => (
                <Link
                  key={article.id}
                  href={`/article/${article.id}`}
                  className="group block rounded-2xl border border-gray-100 p-5 hover:border-gray-300 hover:shadow-md transition-all"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-full ${categoryColor(article.category)}`}
                    >
                      {article.category?.toUpperCase()}
                    </span>
                    <span className="text-xs text-gray-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />{" "}
                      {formatDate(article.published_at)}
                    </span>
                  </div>
                  <h3 className="font-black text-gray-900 leading-snug mb-2 group-hover:text-green-600 transition-colors line-clamp-3">
                    {article.headline}
                  </h3>
                  <p className="text-gray-500 text-sm line-clamp-2">
                    {article.body_short}
                  </p>
                  {/* Language badges */}
                  {article.localized_versions && (
                    <div className="flex gap-1 mt-3 flex-wrap">
                      {Object.keys(article.localized_versions).map((lang) => (
                        <span
                          key={lang}
                          className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full"
                        >
                          🌐 {lang}
                        </span>
                      ))}
                    </div>
                  )}
                </Link>
              ))}
            </div>
          </>
        )}

        {/* Empty state */}
        {articles.length === 0 && (
          <div className="text-center py-32">
            <p className="text-6xl mb-4">📰</p>
            <h2 className="text-2xl font-black text-gray-900 mb-2">
              No articles yet
            </h2>
            <p className="text-gray-500 mb-8">
              Launch your first AI pipeline to generate content
            </p>
            <Link
              href="/workspace/new"
              className="inline-flex items-center gap-2 bg-black text-white font-bold px-6 py-3 rounded-2xl hover:bg-gray-800 transition-colors"
            >
              <Zap className="w-4 h-4" />
              Create First Article
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
