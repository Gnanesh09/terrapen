"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

const LANG_META: Record<string, { name: string; flag: string }> = {
  hi: { name: "हिंदी", flag: "🇮🇳" },
  ta: { name: "தமிழ்", flag: "🇮🇳" },
  te: { name: "తెలుగు", flag: "🇮🇳" },
  bn: { name: "বাংলা", flag: "🇮🇳" },
  mr: { name: "मराठी", flag: "🇮🇳" },
  en: { name: "English", flag: "🇬🇧" },
};

interface LocalizedVersionProps {
  lang: string;
  loc: {
    title?: string;
    summary?: string;
    bullets?: string[];
    body?: string;
  };
}

export default function LocalizedSection({ lang, loc }: LocalizedVersionProps) {
  const [open, setOpen] = useState(false);
  const meta = LANG_META[lang] || { name: lang.toUpperCase(), flag: "🌐" };

  return (
    <div className="border border-gray-100 rounded-2xl overflow-hidden">
      {/* Collapsed header — always visible */}
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors text-left"
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">{meta.flag}</span>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-0.5">
              {meta.name}
            </p>
            <p className="text-sm font-semibold text-gray-800 line-clamp-1">
              {loc.title}
            </p>
          </div>
        </div>
        {open ? (
          <ChevronUp className="w-4 h-4 text-gray-400 flex-shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />
        )}
      </button>

      {/* Expanded full content */}
      {open && (
        <div className="px-5 pb-6 border-t border-gray-100 bg-gray-50/40">
          {/* Summary block */}
          {loc.summary && (
            <div className="bg-white border-l-4 border-green-500 rounded-r-xl p-4 my-4">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">
                Summary
              </p>
              <p className="text-gray-700 text-sm leading-relaxed">
                {loc.summary}
              </p>
            </div>
          )}

          {/* Bullets */}
          {loc.bullets && loc.bullets.length > 0 && (
            <ul className="space-y-2 mb-5">
              {loc.bullets.map((b, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="w-5 h-5 bg-green-100 text-green-700 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <span className="text-gray-700 text-sm">{b}</span>
                </li>
              ))}
            </ul>
          )}

          {/* Full body */}
          {loc.body && (
            <div className="mt-2">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">
                Full Article
              </p>
              {loc.body
                .split("\n")
                .filter(Boolean)
                .map((para, i) => (
                  <p
                    key={i}
                    className="text-gray-700 text-sm leading-relaxed mb-3"
                  >
                    {para}
                  </p>
                ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
