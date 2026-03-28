"use client";
import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import {
  getPipeline,
  runCompliance,
  getCognition,
  getTokens,
  getAnalytics,
} from "@/lib/api";
import { toast } from "sonner";
import {
  CheckCircle2,
  Circle,
  Loader2,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Zap,
  Globe,
  BarChart2,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/cn";
import Link from "next/link";

const STEPS = [
  {
    key: "initialized",
    label: "Brief Received",
    desc: "RSE CognitionState extracted",
  },
  {
    key: "draft_complete",
    label: "Draft Written",
    desc: "AI article generated",
  },
  {
    key: "compliance_complete",
    label: "Compliance Checked",
    desc: "Rules engine applied",
  },
  {
    key: "localization_complete",
    label: "Localized",
    desc: "Multi-language versions created",
  },
  {
    key: "analytics_complete",
    label: "Analytics Done",
    desc: "CTR & SEO scored",
  },
  { key: "published", label: "Published", desc: "Distributed to channels" },
];

function StepIcon({
  done,
  active,
  error,
}: {
  done: boolean;
  active: boolean;
  error: boolean;
}) {
  if (error) return <AlertTriangle className="w-4 h-4 text-red-400" />;
  if (done) return <CheckCircle2 className="w-4 h-4 text-green-400" />;
  if (active)
    return <Loader2 className="w-4 h-4 text-yellow-400 animate-spin" />;
  return <Circle className="w-4 h-4 text-white/20" />;
}

export default function PipelinePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [pipeline, setPipeline] = useState<any>(null);
  const [cognition, setCognition] = useState<any>(null);
  const [tokens, setTokens] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [showArticle, setShowArticle] = useState(false);
  const [showCognition, setShowCognition] = useState(false);
  const [runningCompliance, setRunningCompliance] = useState(false);

  const load = async () => {
    const p = await getPipeline(id);
    setPipeline(p);
    if (p?.token_summary) setTokens(p.token_summary);
  };

  useEffect(() => {
    load();
    getCognition(id)
      .then(setCognition)
      .catch(() => {});
    getTokens(id)
      .then(setTokens)
      .catch(() => {});
    getAnalytics(id)
      .then((d) => setAnalytics(d?.insight))
      .catch(() => {});
  }, [id]);

  const handleRunCompliance = async () => {
    setRunningCompliance(true);
    const tid = toast.loading("Running compliance check...");
    try {
      const res = await runCompliance(id);
      toast.dismiss(tid);
      if (res.flags_count > 0) {
        toast.warning(
          `${res.flags_count} compliance flag(s) found — review required`,
        );
      } else {
        toast.success("Compliance passed! Localization + Analytics done.");
      }
      await load();
      getTokens(id)
        .then(setTokens)
        .catch(() => {});
      getAnalytics(id)
        .then((d) => setAnalytics(d?.insight))
        .catch(() => {});
    } catch (err: any) {
      toast.dismiss(tid);
      toast.error(err?.response?.data?.detail || "Compliance check failed");
    } finally {
      setRunningCompliance(false);
    }
  };

  if (!pipeline)
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-6 h-6 text-white/30 animate-spin" />
      </div>
    );

  const step = pipeline.current_step;
  const status = pipeline.status;
  const article = pipeline.article;

  const getStepStatus = (key: string) => {
    const order = STEPS.map((s) => s.key);
    const currentIdx = order.findIndex((k) => step?.includes(k.split("_")[0]));
    const stepIdx = order.indexOf(key);
    if (status === "failed" && step?.includes(key)) return "error";
    if (step === key || step?.startsWith(key.split("_")[0])) return "active";
    if (stepIdx < currentIdx) return "done";
    return "pending";
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <p className="text-white/30 text-xs mb-1">Pipeline ID</p>
          <p className="text-white font-mono text-sm">{id}</p>
          {article && (
            <h1 className="text-xl font-black text-white mt-2">
              {article.headline}
            </h1>
          )}
        </div>
        <span
          className={cn(
            "text-xs font-bold px-3 py-1.5 rounded-full",
            status === "completed"
              ? "bg-green-500/20 text-green-400"
              : status === "failed"
                ? "bg-red-500/20 text-red-400"
                : status === "awaiting_human"
                  ? "bg-yellow-500/20 text-yellow-400"
                  : "bg-blue-500/20 text-blue-400",
          )}
        >
          {status?.replace(/_/g, " ").toUpperCase()}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Step Tracker */}
        <div className="lg:col-span-1">
          <div className="bg-white/5 border border-white/10 rounded-xl p-4">
            <h2 className="text-xs font-bold text-white/40 uppercase tracking-widest mb-4">
              Pipeline Steps
            </h2>
            <div className="space-y-3">
              {STEPS.map((s, i) => {
                const st = getStepStatus(s.key);
                return (
                  <div key={s.key} className="flex items-start gap-3">
                    <div className="mt-0.5">
                      <StepIcon
                        done={st === "done"}
                        active={st === "active"}
                        error={st === "error"}
                      />
                    </div>
                    <div>
                      <p
                        className={cn(
                          "text-sm font-semibold",
                          st === "done"
                            ? "text-white"
                            : st === "active"
                              ? "text-yellow-400"
                              : st === "error"
                                ? "text-red-400"
                                : "text-white/30",
                        )}
                      >
                        {s.label}
                      </p>
                      <p className="text-xs text-white/20">{s.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Token Savings */}
          {tokens && (
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 mt-4">
              <div className="flex items-center gap-2 mb-3">
                <Zap className="w-4 h-4 text-yellow-400" />
                <h2 className="text-xs font-bold text-white/40 uppercase tracking-widest">
                  RSE Savings
                </h2>
              </div>
              <p className="text-3xl font-black text-green-400">
                {tokens.reduction_percent}%
              </p>
              <p className="text-xs text-white/30 mb-3">
                token reduction vs baseline
              </p>
              <div className="space-y-1 text-xs text-white/40">
                <div className="flex justify-between">
                  <span>Baseline</span>
                  <span className="text-white/60">
                    {tokens.baseline_total_tokens?.toLocaleString()} tokens
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>RSE</span>
                  <span className="text-green-400">
                    {tokens.rse_total_tokens?.toLocaleString()} tokens
                  </span>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-1 mt-1">
                  <span>Cost saved</span>
                  <span className="text-green-400">
                    ${tokens.cost_saved_usd}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Actions + Content */}
        <div className="lg:col-span-2 space-y-4">
          {/* Error */}
          {status === "failed" && pipeline.error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
              <p className="text-red-400 text-sm font-semibold mb-1">
                Pipeline Failed
              </p>
              <p className="text-red-300 text-xs font-mono">{pipeline.error}</p>
            </div>
          )}

          {/* Action Card */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-5">
            <h2 className="text-xs font-bold text-white/40 uppercase tracking-widest mb-4">
              Next Action
            </h2>

            {step === "draft_complete" && (
              <div className="space-y-3">
                <p className="text-sm text-white/70">
                  Draft is ready. Run compliance check to continue.
                </p>
                <button
                  onClick={handleRunCompliance}
                  disabled={runningCompliance}
                  className="flex items-center gap-2 bg-blue-500 hover:bg-blue-400 disabled:opacity-50 text-white font-bold px-4 py-2.5 rounded-lg text-sm transition-colors w-full justify-center"
                >
                  {runningCompliance ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Running
                      Compliance...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" /> Run Compliance Check
                    </>
                  )}
                </button>
              </div>
            )}

            {status === "awaiting_human" && step?.includes("compliance") && (
              <div className="space-y-3">
                <p className="text-sm text-white/70">
                  Compliance flags found. Human review required.
                </p>
                <Link
                  href={`/dashboard/review/${id}`}
                  className="flex items-center justify-center gap-2 bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-4 py-2.5 rounded-lg text-sm transition-colors w-full"
                >
                  <AlertTriangle className="w-4 h-4" /> Review Compliance Flags
                </Link>
              </div>
            )}

            {(status === "awaiting_publish_approval" ||
              status === "approved" ||
              step === "analytics_complete") && (
              <div className="space-y-3">
                <p className="text-sm text-white/70">
                  Pipeline complete. Ready to publish!
                </p>
                <Link
                  href={`/dashboard/publish/${id}`}
                  className="flex items-center justify-center gap-2 bg-green-500 hover:bg-green-400 text-black font-bold px-4 py-2.5 rounded-lg text-sm transition-colors w-full"
                >
                  <ArrowRight className="w-4 h-4" /> Publish Now
                </Link>
              </div>
            )}

            {status === "completed" && (
              <div className="text-center py-4">
                <CheckCircle2 className="w-8 h-8 text-green-400 mx-auto mb-2" />
                <p className="text-green-400 font-bold">
                  Published Successfully!
                </p>
                <Link
                  href="/dashboard/articles"
                  className="text-xs text-white/40 hover:text-white mt-2 inline-block"
                >
                  View all articles →
                </Link>
              </div>
            )}

            {status === "rejected" && (
              <div className="text-center py-4">
                <p className="text-red-400 font-bold mb-2">Pipeline Rejected</p>
                <Link
                  href="/dashboard/new"
                  className="text-xs text-green-400 hover:underline"
                >
                  Start new brief →
                </Link>
              </div>
            )}
          </div>

          {/* Analytics */}
          {analytics && (
            <div className="bg-white/5 border border-white/10 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <BarChart2 className="w-4 h-4 text-purple-400" />
                <h2 className="text-xs font-bold text-white/40 uppercase tracking-widest">
                  Content Analytics
                </h2>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div className="bg-white/5 rounded-lg p-3">
                  <p className="text-xs text-white/30">Audience Fit</p>
                  <p className="text-xl font-black text-white">
                    {Math.round((analytics.audience_fit_score || 0) * 100)}%
                  </p>
                </div>
                <div className="bg-white/5 rounded-lg p-3">
                  <p className="text-xs text-white/30">SEO Score</p>
                  <p className="text-xl font-black text-white">
                    {Math.round((analytics.seo_score || 0) * 100)}%
                  </p>
                </div>
              </div>
              <p className="text-xs text-white/50">
                {analytics.insight_summary}
              </p>
              {analytics.recommended_channels?.length > 0 && (
                <div className="flex items-center gap-2 mt-3">
                  <Globe className="w-3 h-3 text-white/30" />
                  <p className="text-xs text-white/30">Best channels:</p>
                  {analytics.recommended_channels.map((c: string) => (
                    <span
                      key={c}
                      className="text-xs bg-purple-500/20 text-purple-400 px-2 py-0.5 rounded-full"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Article Preview */}
          {article && (
            <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
              <button
                onClick={() => setShowArticle(!showArticle)}
                className="w-full flex items-center justify-between px-5 py-4 hover:bg-white/5 transition-colors"
              >
                <span className="text-xs font-bold text-white/40 uppercase tracking-widest">
                  Article Preview
                </span>
                {showArticle ? (
                  <ChevronUp className="w-4 h-4 text-white/30" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-white/30" />
                )}
              </button>
              {showArticle && (
                <div className="px-5 pb-5 border-t border-white/5">
                  <h3 className="text-white font-bold text-lg mt-4 mb-2">
                    {article.headline}
                  </h3>
                  <p className="text-white/50 text-sm mb-3">
                    {article.body_short}
                  </p>
                  {article.body_bullets?.length > 0 && (
                    <ul className="space-y-1 mb-3">
                      {article.body_bullets.map((b: string, i: number) => (
                        <li
                          key={i}
                          className="flex gap-2 text-xs text-white/50"
                        >
                          <span className="text-green-400">•</span>
                          {b}
                        </li>
                      ))}
                    </ul>
                  )}
                  <p className="text-white/30 text-xs line-clamp-3">
                    {article.body_long?.slice(0, 400)}...
                  </p>
                </div>
              )}
            </div>
          )}

          {/* CognitionState */}
          {cognition && (
            <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
              <button
                onClick={() => setShowCognition(!showCognition)}
                className="w-full flex items-center justify-between px-5 py-4 hover:bg-white/5 transition-colors"
              >
                <span className="text-xs font-bold text-white/40 uppercase tracking-widest">
                  RSE CognitionState
                </span>
                {showCognition ? (
                  <ChevronUp className="w-4 h-4 text-white/30" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-white/30" />
                )}
              </button>
              {showCognition && (
                <div className="px-5 pb-5 border-t border-white/5 mt-0">
                  <pre className="text-xs text-green-300/70 mt-4 overflow-x-auto whitespace-pre-wrap font-mono leading-relaxed">
                    {JSON.stringify(cognition, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
