"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function NewPipelinePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    topic: "",
    category: "markets",
    languages: "hi,ta",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("http://localhost:8000/workspace/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        topic: form.topic,
        category: form.category,
        languages: form.languages.split(",").map((l) => l.trim()),
      }),
    });
    const data = await res.json();
    router.push(`/dashboard/workspace/${data.pipeline_id}`);
  };

  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-8">
        <Link
          href="/dashboard"
          className="text-white/40 hover:text-white text-sm transition-colors"
        >
          ← Dashboard
        </Link>
        <h1 className="text-2xl font-black text-white mt-3">⚡ New Article</h1>
        <p className="text-white/40 text-sm mt-1">
          Start an AI pipeline with human-in-the-loop review
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="text-xs font-bold text-white/40 uppercase tracking-widest block mb-2">
            Topic / Brief
          </label>
          <textarea
            required
            rows={4}
            value={form.topic}
            onChange={(e) => setForm({ ...form, topic: e.target.value })}
            placeholder="e.g. RBI cuts repo rate by 25bps — impact on home loans and middle class EMI..."
            className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-green-500 resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-white/40 uppercase tracking-widest block mb-2">
              Category
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-green-500"
            >
              <option value="markets">Markets</option>
              <option value="economy">Economy</option>
              <option value="policy">Policy</option>
              <option value="tech">Tech</option>
              <option value="startups">Startups</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-white/40 uppercase tracking-widest block mb-2">
              Languages
            </label>
            <input
              value={form.languages}
              onChange={(e) => setForm({ ...form, languages: e.target.value })}
              placeholder="hi, ta, te, bn"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white placeholder-white/20 focus:outline-none focus:border-green-500"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-green-500 hover:bg-green-400 disabled:bg-white/10 disabled:text-white/30 text-black font-black py-4 rounded-2xl transition-colors text-base"
        >
          {loading ? "Starting Pipeline..." : "⚡ Launch Pipeline →"}
        </button>
      </form>
    </div>
  );
}
