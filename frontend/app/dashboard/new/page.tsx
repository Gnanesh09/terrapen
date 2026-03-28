"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { submitBrief } from "@/lib/api";
import { toast } from "sonner";
import { Loader2, Zap, ChevronDown } from "lucide-react";

const TONES = ["neutral", "formal", "conversational", "investigative"];
const AUDIENCES = [
  "retail_investor",
  "institutional",
  "general_public",
  "enterprise",
];
const DOMAINS = ["general", "sebi", "healthcare", "finance"];
const CATEGORIES = [
  "general",
  "markets",
  "economy",
  "tech",
  "finance",
  "world",
];
const CHANNELS = ["web", "wordpress", "whatsapp", "twitter", "email"];
const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिंदी" },
  { code: "ta", label: "தமிழ்" },
  { code: "te", label: "తెలుగు" },
  { code: "bn", label: "বাংলা" },
  { code: "mr", label: "मराठी" },
];

export default function NewBriefPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    topic: "",
    tone: "neutral",
    audience: "general_public",
    channels: ["web"],
    languages: ["en"],
    word_count: 600,
    compliance_domain: "general",
    category: "general",
    raw_data: "",
    custom_instructions: "",
  });

  const toggleMulti = (field: "channels" | "languages", val: string) => {
    setForm((f) => ({
      ...f,
      [field]: f[field].includes(val)
        ? f[field].filter((x) => x !== val)
        : [...f[field], val],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.topic.trim()) {
      toast.error("Topic is required");
      return;
    }
    setLoading(true);
    const tid = toast.loading(
      "Submitting brief... RSE extracting CognitionState...",
    );
    try {
      const res = await submitBrief(form);
      toast.dismiss(tid);
      if (res.error) {
        toast.error(res.error);
        return;
      }
      toast.success(`Draft complete! Headline: "${res.headline}"`);
      router.push(`/dashboard/pipeline/${res.pipeline_id}`);
    } catch (err: any) {
      toast.dismiss(tid);
      toast.error(err?.response?.data?.detail || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-black text-white">New Brief</h1>
        <p className="text-white/40 text-sm mt-1">
          Fill in the brief. RSE extracts CognitionState once. All 5 agents
          reuse it.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Topic */}
        <div>
          <label className="block text-xs font-bold text-white/60 uppercase tracking-widest mb-2">
            Topic *
          </label>
          <textarea
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-green-500 resize-none text-sm"
            rows={3}
            placeholder="e.g. RBI cuts repo rate by 25 basis points — impact on home loans and equity markets"
            value={form.topic}
            onChange={(e) => setForm({ ...form, topic: e.target.value })}
          />
        </div>

        {/* Row: Tone + Audience */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-white/60 uppercase tracking-widest mb-2">
              Tone
            </label>
            <div className="relative">
              <select
                className="w-full appearance-none bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500"
                value={form.tone}
                onChange={(e) => setForm({ ...form, tone: e.target.value })}
              >
                {TONES.map((t) => (
                  <option key={t} value={t} className="bg-gray-900">
                    {t}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-white/30 absolute right-3 top-3 pointer-events-none" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-white/60 uppercase tracking-widest mb-2">
              Audience
            </label>
            <div className="relative">
              <select
                className="w-full appearance-none bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500"
                value={form.audience}
                onChange={(e) => setForm({ ...form, audience: e.target.value })}
              >
                {AUDIENCES.map((a) => (
                  <option key={a} value={a} className="bg-gray-900">
                    {a}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-white/30 absolute right-3 top-3 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Row: Category + Compliance + Word Count */}
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-white/60 uppercase tracking-widest mb-2">
              Category
            </label>
            <div className="relative">
              <select
                className="w-full appearance-none bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c} className="bg-gray-900">
                    {c}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-white/30 absolute right-3 top-3 pointer-events-none" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-white/60 uppercase tracking-widest mb-2">
              Compliance
            </label>
            <div className="relative">
              <select
                className="w-full appearance-none bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500"
                value={form.compliance_domain}
                onChange={(e) =>
                  setForm({ ...form, compliance_domain: e.target.value })
                }
              >
                {DOMAINS.map((d) => (
                  <option key={d} value={d} className="bg-gray-900">
                    {d}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-white/30 absolute right-3 top-3 pointer-events-none" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-white/60 uppercase tracking-widest mb-2">
              Word Count
            </label>
            <input
              type="number"
              min={100}
              max={5000}
              step={100}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-green-500"
              value={form.word_count}
              onChange={(e) =>
                setForm({
                  ...form,
                  word_count: parseInt(e.target.value) || 600,
                })
              }
            />
          </div>
        </div>

        {/* Channels */}
        <div>
          <label className="block text-xs font-bold text-white/60 uppercase tracking-widest mb-2">
            Channels
          </label>
          <div className="flex flex-wrap gap-2">
            {CHANNELS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => toggleMulti("channels", c)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                  form.channels.includes(c)
                    ? "bg-green-500/20 border-green-500 text-green-400"
                    : "bg-white/5 border-white/10 text-white/40 hover:border-white/30"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Languages */}
        <div>
          <label className="block text-xs font-bold text-white/60 uppercase tracking-widest mb-2">
            Languages
          </label>
          <div className="flex flex-wrap gap-2">
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => toggleMulti("languages", l.code)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                  form.languages.includes(l.code)
                    ? "bg-blue-500/20 border-blue-500 text-blue-400"
                    : "bg-white/5 border-white/10 text-white/40 hover:border-white/30"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        {/* Raw Data */}
        <div>
          <label className="block text-xs font-bold text-white/60 uppercase tracking-widest mb-2">
            Raw Data / Source Material{" "}
            <span className="text-white/20 normal-case font-normal">
              (optional)
            </span>
          </label>
          <textarea
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-green-500 resize-none text-sm"
            rows={3}
            placeholder="Paste press release, data, or notes here..."
            value={form.raw_data}
            onChange={(e) => setForm({ ...form, raw_data: e.target.value })}
          />
        </div>

        {/* Custom Instructions */}
        <div>
          <label className="block text-xs font-bold text-white/60 uppercase tracking-widest mb-2">
            Custom Instructions{" "}
            <span className="text-white/20 normal-case font-normal">
              (optional)
            </span>
          </label>
          <input
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-white/20 focus:outline-none focus:border-green-500 text-sm"
            placeholder="e.g. Focus on retail impact. Avoid technical jargon."
            value={form.custom_instructions}
            onChange={(e) =>
              setForm({ ...form, custom_instructions: e.target.value })
            }
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 bg-green-500 hover:bg-green-400 disabled:bg-green-900 disabled:text-green-600 text-black font-black py-3 rounded-xl transition-colors text-sm"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Running Pipeline...
            </>
          ) : (
            <>
              <Zap className="w-4 h-4" /> Submit Brief & Run Pipeline
            </>
          )}
        </button>
      </form>
    </div>
  );
}
