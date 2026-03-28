import { getArticle } from "@/lib/api";
import { formatDate, categoryColor, LANGUAGE_NAMES } from "@/lib/utils";
import { Clock, User, Tag, ArrowLeft, Globe } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

export const revalidate = 60;

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params; // ← await here too

  let article;
  try {
    article = await getArticle(id);
    if (!article || article.error) notFound();
  } catch {
    notFound();
  }

  const languages = Object.keys(article.localized_versions || {});

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-black mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Home
      </Link>

      <div className="flex items-center gap-3 mb-4">
        <span
          className={`text-xs font-bold px-3 py-1 rounded-full ${categoryColor(article.category)}`}
        >
          {article.category?.toUpperCase()}
        </span>
        <span className="text-xs text-gray-400 flex items-center gap-1">
          <Clock className="w-3 h-3" /> {formatDate(article.published_at)}
        </span>
      </div>

      <h1 className="text-3xl sm:text-4xl font-black text-gray-900 leading-tight mb-4">
        {article.headline}
      </h1>

      <div className="flex items-center gap-4 pb-6 border-b border-gray-200 mb-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-black rounded-full flex items-center justify-center">
            <User className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-800">
              {article.author}
            </p>
            <p className="text-xs text-gray-400">AI Generated · ZOOFLY INK</p>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="bg-gray-50 border-l-4 border-green-500 rounded-r-xl p-5 mb-8">
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">
          Summary
        </p>
        <p className="text-gray-700 leading-relaxed">{article.body_short}</p>
      </div>

      {/* Key Points */}
      {article.body_bullets?.length > 0 && (
        <div className="mb-8">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">
            Key Points
          </h3>
          <ul className="space-y-2">
            {article.body_bullets.map((b: string, i: number) => (
              <li key={i} className="flex items-start gap-3">
                <span className="w-5 h-5 bg-green-100 text-green-700 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span className="text-gray-700 text-sm">{b}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Body */}
      <div className="mb-10">
        {article.body_long
          ?.split("\n")
          .filter(Boolean)
          .map((para: string, i: number) => (
            <p key={i} className="text-gray-800 leading-relaxed mb-4 text-base">
              {para}
            </p>
          ))}
      </div>

      {/* Tags */}
      {article.tags?.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap mb-8">
          <Tag className="w-4 h-4 text-gray-400" />
          {article.tags.map((tag: string) => (
            <span
              key={tag}
              className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-xs font-medium"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Localized Versions */}
      {languages.length > 0 && (
        <div className="border-t border-gray-100 pt-8">
          <div className="flex items-center gap-2 mb-4">
            <Globe className="w-4 h-4 text-gray-400" />
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">
              Also Available In
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {languages.map((lang) => {
              const loc = article.localized_versions[lang];
              return (
                <div
                  key={lang}
                  className="bg-gray-50 rounded-xl p-4 border border-gray-100"
                >
                  <span className="text-xs font-bold bg-black text-white px-2 py-0.5 rounded-full">
                    {LANGUAGE_NAMES[lang] || lang}
                  </span>
                  <h4 className="font-semibold text-gray-800 text-sm mt-2 mb-1">
                    {loc.title}
                  </h4>
                  <p className="text-gray-500 text-xs line-clamp-3">
                    {loc.summary}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </main>
  );
}
