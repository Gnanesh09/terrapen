"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { getPublishedArticles } from "@/lib/api";
import {
  FilePlus,
  Zap,
  TrendingUp,
  Globe,
  CheckCircle,
  Clock,
} from "lucide-react";
import { timeAgo, categoryColor } from "@/lib/utils";

export default function DashboardHome() {
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPublishedArticles(10)
      .then((d) => setArticles(d.articles || []))
      .finally(() => setLoading(false));
  }, []);

  const stats = [
    {
      label: "Published",
      value: articles.length,
      icon: CheckCircle,
      color: "text-green-400",
    },
    {
      label: "Avg Token Save",
      value: "80%",
      icon: Zap,
      color: "text-yellow-400",
    },
    { label: "Languages", value: "6", icon: Globe, color: "text-blue-400" },
    {
      label: "Channels",
      value: "4+",
      icon: TrendingUp,
      color: "text-purple-400",
    },
  ];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-black text-white">Dashboard</h1>
          <p className="text-white/40 text-sm mt-1">
            Your AI content operations center
          </p>
        </div>
        <Link
          href="/dashboard/workspace/new"
          className="flex items-center gap-2 bg-green-500 hover:bg-green-400 text-black font-bold px-4 py-2 rounded-lg text-sm transition-colors"
        >
          <FilePlus className="w-4 h-4" /> New Brief
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((s) => (
          <div
            key={s.label}
            className="bg-white/5 border border-white/10 rounded-xl p-4"
          >
            <s.icon className={`w-5 h-5 ${s.color} mb-2`} />
            <p className="text-2xl font-black text-white">{s.value}</p>
            <p className="text-white/40 text-xs mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Recent Articles */}
      <div className="bg-white/5 border border-white/10 rounded-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <h2 className="font-bold text-sm text-white">Recent Articles</h2>
          <Link
            href="/dashboard/articles"
            className="text-xs text-green-400 hover:text-green-300"
          >
            View all →
          </Link>
        </div>
        {loading ? (
          <div className="p-8 text-center text-white/30 text-sm">
            Loading...
          </div>
        ) : articles.length === 0 ? (
          <div className="p-8 text-center">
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
              <Link
                key={a.id}
                href={`/dashboard/pipeline/${a.id}`}
                className="flex items-start gap-4 px-5 py-4 hover:bg-white/5 transition-colors group"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white group-hover:text-green-400 transition-colors line-clamp-1">
                    {a.headline}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${categoryColor(a.category)}`}
                    >
                      {a.category}
                    </span>
                    <span className="text-xs text-white/30 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {timeAgo(a.published_at)}
                    </span>
                  </div>
                </div>
                <span className="text-xs text-green-400 bg-green-400/10 px-2 py-1 rounded-full font-medium">
                  Published
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
