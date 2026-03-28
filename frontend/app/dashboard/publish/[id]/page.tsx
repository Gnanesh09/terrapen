"use client";
import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  getPipeline,
  publishContent,
  getAdapters,
  registerAdapter,
} from "@/lib/api";
import { toast } from "sonner";
import { Send, Plus, Loader2, CheckCircle, XCircle, Globe } from "lucide-react";

const BUILT_IN = ["wordpress", "whatsapp", "twitter", "email", "web"];
const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिंदी" },
  { code: "ta", label: "தமிழ்" },
  { code: "te", label: "తెలుగు" },
];

export default function PublishPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [pipeline, setPipeline] = useState<any>(null);
  const [selectedChannels, setSelectedChannels] = useState<string[]>(["web"]);
  const [language, setLanguage] = useState("en");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customAdapter, setCustomAdapter] = useState({
    name: "",
    url: "",
    auth_type: "none",
    auth_value: "",
  });

  useEffect(() => {
    getPipeline(id).then(setPipeline);
  }, [id]);

  const toggleChannel = (c: string) => {
    setSelectedChannels((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c],
    );
  };

  const handlePublish = async () => {
    if (!selectedChannels.length) {
      toast.error("Select at least one channel");
      return;
    }
    setLoading(true);
    const tid = toast.loading("Publishing to channels...");
    try {
      const res = await publishContent({
        pipeline_id: id,
        channels: selectedChannels,
        language,
      });
      toast.dismiss(tid);
      setResults(res.results || []);
      if (res.success_count > 0) {
        toast.success(
          `Published to ${res.success_count}/${res.total_channels} channels!`,
        );
        setTimeout(() => router.push(`/dashboard/pipeline/${id}`), 1500);
      } else {
        toast.error("All channels failed. Check adapter configs.");
      }
    } catch (err: any) {
      toast.dismiss(tid);
      toast.error(err?.response?.data?.detail || "Publish failed");
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterAdapter = async () => {
    if (!customAdapter.name || !customAdapter.url) {
      toast.error("Name and URL required");
      return;
    }
    try {
      await registerAdapter({
        name: customAdapter.name,
        url: customAdapter.url,
        method: "POST",
        headers: {},
        auth_type: customAdapter.auth_type,
        auth_value: customAdapter.auth_value || undefined,
        payload_template: {
          articleTitle: "{{title}}",
          articleBody: "{{body}}",
          summary: "{{summary}}",
          tags: "{{tags}}",
        },
      });
      toast.success(`Adapter "${customAdapter.name}" registered!`);
      setSelectedChannels((p) => [...p, customAdapter.name]);
      setShowCustomForm(false);
      setCustomAdapter({
        name: "",
        url: "",
        auth_type: "none",
        auth_value: "",
      });
    } catch {
      toast.error("Failed to register adapter");
    }
  };

  const article = pipeline?.article;

  return (
    <div className="max-w-3xl mx-auto p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-black text-white">Publish</h1>
        {article && (
          <p className="text-white/40 text-sm mt-1">{article.headline}</p>
        )}
      </div>

      {/* Results */}
      {results.length > 0 && (
        <div className="mb-6 space-y-2">
          {results.map((r, i) => (
            <div
              key={i}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${
                r.status === "success"
                  ? "bg-green-500/10 border-green-500/30"
                  : "bg-red-500/10 border-red-500/30"
              }`}
            >
              {r.status === "success" ? (
                <CheckCircle className="w-4 h-4 text-green-400" />
              ) : (
                <XCircle className="w-4 h-4 text-red-400" />
              )}
              <span className="text-sm font-medium text-white">
                {r.channel}
              </span>
              <span className="text-xs text-white/40 ml-auto">
                {r.status === "success"
                  ? `HTTP ${r.response_code}`
                  : r.error_message}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Channel Selection */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-5 mb-4">
        <h2 className="text-xs font-bold text-white/40 uppercase tracking-widest mb-4">
          Select Channels
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
          {BUILT_IN.map((c) => (
            <button
              key={c}
              onClick={() => toggleChannel(c)}
              className={`py-3 rounded-xl border text-sm font-medium transition-all ${
                selectedChannels.includes(c)
                  ? "bg-green-500/20 border-green-500 text-green-400"
                  : "bg-white/5 border-white/10 text-white/40 hover:border-white/30"
              }`}
            >
              {c}
            </button>
          ))}
          <button
            onClick={() => setShowCustomForm(!showCustomForm)}
            className="py-3 rounded-xl border border-dashed border-white/20 text-white/30 hover:border-white/50 hover:text-white/60 text-sm transition-all flex items-center justify-center gap-1"
          >
            <Plus className="w-4 h-4" /> Custom
          </button>
        </div>

        {/* Custom Adapter Form */}
        {showCustomForm && (
          <div className="border-t border-white/10 pt-4 space-y-3">
            <p className="text-xs font-bold text-white/40 uppercase tracking-widest">
              Register Custom Endpoint
            </p>
            <div className="grid grid-cols-2 gap-3">
              <input
                className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm placeholder-white/20 focus:outline-none focus:border-green-500"
                placeholder="Name (e.g. my_cms)"
                value={customAdapter.name}
                onChange={(e) =>
                  setCustomAdapter({ ...customAdapter, name: e.target.value })
                }
              />
              <input
                className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm placeholder-white/20 focus:outline-none focus:border-green-500"
                placeholder="Endpoint URL"
                value={customAdapter.url}
                onChange={(e) =>
                  setCustomAdapter({ ...customAdapter, url: e.target.value })
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <select
                className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-green-500"
                value={customAdapter.auth_type}
                onChange={(e) =>
                  setCustomAdapter({
                    ...customAdapter,
                    auth_type: e.target.value,
                  })
                }
              >
                <option value="none" className="bg-gray-900">
                  No Auth
                </option>
                <option value="bearer" className="bg-gray-900">
                  Bearer Token
                </option>
                <option value="api_key" className="bg-gray-900">
                  API Key
                </option>
              </select>
              {customAdapter.auth_type !== "none" && (
                <input
                  className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm placeholder-white/20 focus:outline-none focus:border-green-500"
                  placeholder="Auth value"
                  value={customAdapter.auth_value}
                  onChange={(e) =>
                    setCustomAdapter({
                      ...customAdapter,
                      auth_value: e.target.value,
                    })
                  }
                />
              )}
            </div>
            <button
              onClick={handleRegisterAdapter}
              className="bg-blue-500 hover:bg-blue-400 text-white font-bold px-4 py-2 rounded-lg text-sm transition-colors"
            >
              Register & Add
            </button>
          </div>
        )}
      </div>

      {/* Language */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-5 mb-6">
        <h2 className="text-xs font-bold text-white/40 uppercase tracking-widest mb-3">
          Publish Language
        </h2>
        <div className="flex flex-wrap gap-2">
          {LANGUAGES.map((l) => (
            <button
              key={l.code}
              onClick={() => setLanguage(l.code)}
              className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
                language === l.code
                  ? "bg-blue-500/20 border-blue-500 text-blue-400"
                  : "bg-white/5 border-white/10 text-white/40 hover:border-white/30"
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      {/* Publish Button */}
      <button
        onClick={handlePublish}
        disabled={loading || !selectedChannels.length}
        className="w-full flex items-center justify-center gap-2 bg-green-500 hover:bg-green-400 disabled:opacity-50 text-black font-black py-3 rounded-xl text-sm transition-colors"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" /> Publishing...
          </>
        ) : (
          <>
            <Send className="w-4 h-4" /> Publish to {selectedChannels.length}{" "}
            Channel{selectedChannels.length !== 1 ? "s" : ""}
          </>
        )}
      </button>
    </div>
  );
}
