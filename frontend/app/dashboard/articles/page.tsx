"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { getPublishedArticles } from "@/lib/api";
import { timeAgo, categoryColor, LANGUAGE_NAMES } from "@/lib/utils";
import { ExternalLink, Globe, Clock, RefreshCw } from "lucide-react";

function normalizeArticle(a: any) {
  const id = a.id || a.pipeline_id || a._id || "";
  // Use localized Hindi title as fallback if English headline empty
  const headline =
    a.headline ||
    a.localized_versions?.hi?.title ||
    a.localized_versions?.ta?.title ||
    "Untitled Article";
  const summary =
    a.body_short || a.localized_versions?.hi?.summary || "No summary available";
  return { ...a, id, headline, summary };
}

export default function ArticlesPage() {
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    getPublishedArticles(50)
      .then((d) => {
        const normalized = (d.articles || []).map(normalizeArticle);
        setArticles(normalized);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-black text-white">All Articles</h1>
          <p className="text-white/40 text-sm mt-1">
            {articles.length} article{articles.length !== 1 ? "s" : ""}{" "}
            published
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={load}
            className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white/60 hover:text-white px-3 py-2 rounded-lg text-sm transition-all"
          >
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
          <Link
            href="/dashboard/new"
            className="bg-green-500 hover:bg-green-400 text-black font-bold px-4 py-2 rounded-lg text-sm"
          >
            + New Brief
          </Link>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
        {/* Header Row */}
        <div className="grid grid-cols-12 gap-4 px-5 py-3 border-b border-white/10 text-xs font-bold text-white/30 uppercase tracking-widest">
          <div className="col-span-5">Article</div>
          <div className="col-span-2">Category</div>
          <div className="col-span-2">Languages</div>
          <div className="col-span-2">Published</div>
          <div className="col-span-1">View</div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-white/30 text-sm">
            Loading articles...
          </div>
        ) : articles.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-white/30 text-sm mb-3">No articles yet.</p>
            <Link
              href="/dashboard/new"
              className="text-green-400 text-sm hover:underline"
            >
              Create your first brief →
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {articles.map((a) => (
              <div
                key={a.id}
                className="grid grid-cols-12 gap-4 px-5 py-4 hover:bg-white/5 transition-colors items-center"
              >
                {/* Title + Summary */}
                <div className="col-span-5 min-w-0">
                  <p className="text-sm font-semibold text-white line-clamp-1 mb-1">
                    {a.headline}
                  </p>
                  <p className="text-xs text-white/30 line-clamp-1">
                    {a.summary}
                  </p>
                </div>

                {/* Category */}
                <div className="col-span-2">
                  <span
                    className={`text-xs font-bold px-2 py-1 rounded-full ${categoryColor(a.category)}`}
                  >
                    {a.category || "general"}
                  </span>
                </div>

                {/* Languages */}
                <div className="col-span-2 flex items-center gap-1 flex-wrap">
                  <Globe className="w-3 h-3 text-white/20" />
                  {["en", ...Object.keys(a.localized_versions || {})].map(
                    (lang) => (
                      <span
                        key={lang}
                        className="text-xs bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded font-medium"
                      >
                        {lang.toUpperCase()}
                      </span>
                    ),
                  )}
                </div>

                {/* Published At */}
                <div className="col-span-2">
                  <span className="text-xs text-white/30 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {timeAgo(a.published_at)}
                  </span>
                </div>

                {/* Actions */}
                <div className="col-span-1 flex items-center gap-2">
                  <Link
                    href={`/dashboard/pipeline/${a.id}`}
                    className="text-xs text-white/30 hover:text-white transition-colors"
                    title="View Pipeline"
                  >
                    Pipeline
                  </Link>
                  <Link
                    href={`/article/${a.id}`}
                    target="_blank"
                    className="text-green-400 hover:text-green-300"
                    title="Read Article"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Also show articles with empty English but has localized content */}
      {articles.some((a) => !a.body_long && a.localized_versions?.hi) && (
        <div className="mt-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4">
          <p className="text-yellow-400 text-xs font-bold mb-1">
            ⚠ Some articles have empty English body but localized versions exist
          </p>
          <p className="text-white/40 text-xs">
            This is the draft_agent parse bug. Submit a new brief to get clean
            articles. Old articles still show Hindi/Tamil content on the article
            page.
          </p>
        </div>
      )}
    </div>
  );
}
