"use client";
import { Article } from "@/types";

export default function TickerBanner({ articles }: { articles: Article[] }) {
  if (!articles.length) return null;
  const text = articles.map((a) => `● ${a.headline}`).join("     ");
  return (
    <div className="bg-black text-white text-sm py-2 overflow-hidden">
      <div className="flex whitespace-nowrap animate-marquee">
        <span className="inline-block px-4">{text}</span>
        <span className="inline-block px-4" aria-hidden>
          {text}
        </span>
      </div>
    </div>
  );
}
