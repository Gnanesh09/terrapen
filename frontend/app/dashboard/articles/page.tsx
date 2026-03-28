"use client";
import { useEffect, useState } from "react";
import { getPublishedArticles } from "@/lib/api";
import { timeAgo, categoryColor } from "@/lib/utils";
import Link from "next/link";
import { Clock, ExternalLink, Loader2 } from "lucide-react";

export default function ArticlesPage() {
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPublishedArticles(50)
      .then((d) => setArticles(d.articles || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-black text-white">All Articles</h1>
          <p className="text-white/40 text-sm mt-1">
            {articles.length} published articles
          </p>
        </div>
        <Link
          href="/dashboard/new"
          className="bg-green-500 hover:bg-green-400 text-black font-bold px-4 py-2 rounded-lg text-sm transition-colors"
        >
          + New Brief
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="w-6 h-6 text-white/30 animate-spin" />
        </div>
      ) : articles.length === 0 ? (
        <div className="text-center py-24">
          <p className="text-white/30 text-sm">No articles yet.</p>
          <Link
            href="/dashboard/new"
            className="text-green-400 text-sm hover:underline mt-2 inline-block"
          >
            Create your first brief →
          </Link>
        </div>
      ) : (
        <div className="space-y-2">
          {articles.map((a) => (
            <div
              key={a.id}
              className="bg-white/5 border border-white/10 hover:border-white/20 rounded-xl px-5 py-4 transition-all flex items-start gap-4"
            >
              <div className="flex-1 min-w-0">
                <p className="text-white font-semibold text-sm mb-1 line-clamp-1">
                  {a.headline}
                </p>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${categoryColor(a.category)}`}
                  >
                    {a.category}
                  </span>
                  <span className="text-white/30 text-xs flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {timeAgo(a.published_at)}
                  </span>
                  {a.localized_versions &&
                    Object.keys(a.localized_versions).length > 0 && (
                      <span className="text-xs text-blue-400">
                        +{Object.keys(a.localized_versions).length} lang
                      </span>
                    )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href={`/dashboard/pipeline/${a.id}`}
                  className="text-xs text-white/30 hover:text-white transition-colors flex items-center gap-1"
                >
                  Pipeline <ExternalLink className="w-3 h-3" />
                </Link>
                <Link
                  href={`/article/${a.id}`}
                  target="_blank"
                  className="text-xs text-green-400 hover:text-green-300 transition-colors flex items-center gap-1"
                >
                  View <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
