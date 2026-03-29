"use client";

import Link from "next/link";
import { CheckCircle, ExternalLink } from "lucide-react";

interface Props {
  article: any;
  pipelineId: string;
}

export default function ArticlePreview({ article, pipelineId }: Props) {
  const handlePublish = async () => {
    await fetch("http://localhost:8000/publish/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        pipeline_id: pipelineId,
        channels: ["web"],
        language: "en",
      }),
    });
    alert("✅ Published to articles!");
  };

  return (
    <div className="border border-green-500/30 bg-green-500/5 rounded-2xl overflow-hidden">
      <div className="px-5 py-4 border-b border-green-500/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-green-400" />
          <span className="text-sm font-black text-green-400 uppercase tracking-widest">
            Pipeline Complete
          </span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handlePublish}
            className="bg-green-600 hover:bg-green-500 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors"
          >
            🚀 Publish
          </button>
          <Link
            href={`/article/${pipelineId}`}
            className="flex items-center gap-1 bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-bold px-4 py-2 rounded-xl transition-colors"
          >
            View <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      </div>

      <div className="px-5 py-4 space-y-3">
        <h3 className="text-white font-black text-lg leading-tight">
          {article.headline}
        </h3>

        {article.body_short && (
          <p className="text-gray-400 text-sm leading-relaxed">
            {article.body_short}
          </p>
        )}

        {article.body_bullets?.length > 0 && (
          <ul className="space-y-1 mt-2">
            {article.body_bullets.map((b: string, i: number) => (
              <li
                key={i}
                className="flex items-start gap-2 text-sm text-gray-400"
              >
                <span className="text-green-400 mt-0.5 flex-shrink-0">✓</span>
                {b}
              </li>
            ))}
          </ul>
        )}

        {/* Localized versions badge */}
        {article.localized_versions && (
          <div className="flex gap-2 flex-wrap pt-2">
            {Object.keys(article.localized_versions).map((lang) => (
              <span
                key={lang}
                className="bg-gray-800 text-gray-400 text-xs px-2 py-1 rounded-full font-mono"
              >
                🌐 {lang}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
