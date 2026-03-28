import Link from "next/link";
import { Article } from "@/types";
import { timeAgo, categoryColor, categoryDot } from "@/lib/utils";
import { Clock, Tag } from "lucide-react";

interface Props {
  article: Article;
  variant?: "featured" | "compact" | "default";
}

export default function ArticleCard({ article, variant = "default" }: Props) {
  const href = `/article/${article.id}`;

  if (variant === "featured") {
    return (
      <Link href={href} className="group block">
        <div className="relative bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-8 min-h-[380px] flex flex-col justify-end overflow-hidden hover:shadow-2xl transition-shadow">
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          <div className="relative z-10">
            <span
              className={`inline-block text-xs font-bold px-2 py-1 rounded-full mb-3 ${categoryColor(article.category)}`}
            >
              {article.category?.toUpperCase()}
            </span>
            <h2 className="text-white text-2xl font-bold leading-tight mb-3 group-hover:text-green-300 transition-colors">
              {article.headline}
            </h2>
            <p className="text-gray-300 text-sm line-clamp-2 mb-4">
              {article.body_short}
            </p>
            <div className="flex items-center gap-3 text-gray-400 text-xs">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" /> {timeAgo(article.published_at)}
              </span>
              <span>•</span>
              <span>{article.author}</span>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  if (variant === "compact") {
    return (
      <Link
        href={href}
        className="group flex gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors"
      >
        <div
          className={`w-1 rounded-full flex-shrink-0 ${categoryDot(article.category)}`}
        />
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 group-hover:text-green-700 transition-colors">
            {article.headline}
          </h3>
          <p className="text-xs text-gray-400 mt-1">
            {timeAgo(article.published_at)}
          </p>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={href}
      className="group block bg-white rounded-xl border border-gray-100 hover:border-gray-300 hover:shadow-md transition-all p-5"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <span
          className={`text-xs font-bold px-2 py-0.5 rounded-full ${categoryColor(article.category)}`}
        >
          {article.category?.toUpperCase()}
        </span>
        <span className="text-xs text-gray-400 flex items-center gap-1 whitespace-nowrap">
          <Clock className="w-3 h-3" /> {timeAgo(article.published_at)}
        </span>
      </div>
      <h2 className="text-gray-900 font-bold text-lg leading-snug mb-2 group-hover:text-green-700 transition-colors">
        {article.headline}
      </h2>
      <p className="text-gray-500 text-sm line-clamp-2 mb-4">
        {article.body_short}
      </p>
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-400">{article.author}</span>
        {article.tags?.length > 0 && (
          <div className="flex items-center gap-1">
            <Tag className="w-3 h-3 text-gray-300" />
            <span className="text-xs text-gray-400">{article.tags[0]}</span>
          </div>
        )}
      </div>
    </Link>
  );
}
