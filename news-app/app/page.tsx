import { getArticles } from "@/lib/api";
import ArticleCard from "@/components/ArticleCard";
import CategoryFilter from "@/components/CategoryFilter";
import TickerBanner from "@/components/TickerBanner";
import { Article } from "@/types";

interface Props {
  searchParams: Promise<{ category?: string }>;
}

export const revalidate = 60;

export default async function HomePage({ searchParams }: Props) {
  const { category: rawCategory } = await searchParams; // ← await here
  const category = rawCategory || "all";

  let articles: Article[] = [];

  try {
    const res = await getArticles({
      limit: 20,
      category: category !== "all" ? category : undefined,
    });
    articles = res.articles || [];
  } catch {
    articles = [];
  }

  const featured = articles[0];
  const secondary = articles.slice(1, 3);
  const rest = articles.slice(3);

  return (
    <>
      <TickerBanner articles={articles.slice(0, 5)} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-6">
          <CategoryFilter active={category} />
        </div>

        {articles.length === 0 ? (
          <div className="text-center py-24">
            <div className="text-6xl mb-4">📰</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              No articles yet
            </h2>
            <p className="text-gray-500 mb-4">
              Submit a brief via the API to generate your first article.
            </p>
            <code className="bg-gray-100 text-green-700 px-4 py-2 rounded-lg text-sm">
              POST http://localhost:8000/brief
            </code>
          </div>
        ) : (
          <>
            {/* Hero */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              <div className="lg:col-span-2">
                {featured && (
                  <ArticleCard article={featured} variant="featured" />
                )}
              </div>
              <div className="flex flex-col gap-4">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                  Latest
                </h3>
                {secondary.map((a) => (
                  <ArticleCard key={a.id} article={a} variant="compact" />
                ))}
              </div>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-3 mb-6">
              <div className="h-px bg-gray-200 flex-1" />
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                More Stories
              </span>
              <div className="h-px bg-gray-200 flex-1" />
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {rest.map((a) => (
                <ArticleCard key={a.id} article={a} />
              ))}
            </div>
          </>
        )}
      </main>
    </>
  );
}
