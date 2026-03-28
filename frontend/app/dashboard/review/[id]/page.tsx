"use client";
import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getPipeline, submitReview } from "@/lib/api";
import { toast } from "sonner";
import {
  AlertTriangle,
  CheckCircle,
  XCircle,
  Edit3,
  Loader2,
} from "lucide-react";

export default function ReviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [pipeline, setPipeline] = useState<any>(null);
  const [decision, setDecision] = useState<"accept" | "reject" | "modify">(
    "accept",
  );
  const [modifications, setModifications] = useState("");
  const [reviewer, setReviewer] = useState("editor");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getPipeline(id).then(setPipeline);
  }, [id]);

  const handleSubmit = async () => {
    if (decision === "modify" && !modifications.trim()) {
      toast.error("Provide modified article text");
      return;
    }
    setLoading(true);
    const tid = toast.loading("Submitting review decision...");
    try {
      const res = await submitReview({
        pipeline_id: id,
        gate: "compliance",
        decision,
        modifications: decision === "modify" ? modifications : undefined,
        reviewer,
      });
      toast.dismiss(tid);
      toast.success(`Decision: ${decision} submitted`);
      router.push(`/dashboard/pipeline/${id}`);
    } catch (err: any) {
      toast.dismiss(tid);
      toast.error(err?.response?.data?.detail || "Review submission failed");
    } finally {
      setLoading(false);
    }
  };

  const flags = pipeline?.compliance_report?.flags || [];
  const article = pipeline?.article;

  return (
    <div className="max-w-4xl mx-auto p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-black text-white">Compliance Review</h1>
        <p className="text-white/40 text-sm mt-1">Pipeline: {id}</p>
      </div>

      {/* Flags */}
      {flags.length > 0 && (
        <div className="mb-6 space-y-3">
          <h2 className="text-xs font-bold text-white/40 uppercase tracking-widest mb-3">
            {flags.length} Flag{flags.length > 1 ? "s" : ""} Found
          </h2>
          {flags.map((f: any, i: number) => (
            <div
              key={i}
              className={`rounded-xl p-4 border ${
                f.severity === "high"
                  ? "bg-red-500/10 border-red-500/30"
                  : "bg-yellow-500/10 border-yellow-500/30"
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle
                  className={`w-4 h-4 ${f.severity === "high" ? "text-red-400" : "text-yellow-400"}`}
                />
                <span
                  className={`text-xs font-bold uppercase ${f.severity === "high" ? "text-red-400" : "text-yellow-400"}`}
                >
                  {f.severity} · {f.rule_id}
                </span>
              </div>
              <p className="text-sm text-white/70 mb-1">
                <span className="font-semibold text-white">Found: </span>
                &ldquo;{f.original_text}&rdquo;
              </p>
              <p className="text-sm text-white/50 mb-1">
                <span className="font-semibold text-white/70">Reason: </span>
                {f.flagged_reason}
              </p>
              <p className="text-sm text-green-400">
                <span className="font-semibold">Suggestion: </span>
                {f.suggested_replacement}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Decision */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-5 mb-6">
        <h2 className="text-xs font-bold text-white/40 uppercase tracking-widest mb-4">
          Your Decision
        </h2>
        <div className="grid grid-cols-3 gap-3 mb-4">
          {[
            {
              val: "accept",
              label: "Accept",
              icon: CheckCircle,
              color: "border-green-500 bg-green-500/20 text-green-400",
            },
            {
              val: "modify",
              label: "Modify",
              icon: Edit3,
              color: "border-blue-500 bg-blue-500/20 text-blue-400",
            },
            {
              val: "reject",
              label: "Reject",
              icon: XCircle,
              color: "border-red-500 bg-red-500/20 text-red-400",
            },
          ].map(({ val, label, icon: Icon, color }) => (
            <button
              key={val}
              onClick={() => setDecision(val as any)}
              className={`flex items-center justify-center gap-2 py-3 rounded-xl border text-sm font-bold transition-all ${
                decision === val
                  ? color
                  : "border-white/10 text-white/30 hover:border-white/30"
              }`}
            >
              <Icon className="w-4 h-4" /> {label}
            </button>
          ))}
        </div>

        {decision === "modify" && (
          <div className="mt-4">
            <label className="block text-xs font-bold text-white/40 uppercase tracking-widest mb-2">
              Modified Article Body
            </label>
            <textarea
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/20 focus:outline-none focus:border-blue-500 resize-none text-sm font-mono"
              rows={8}
              placeholder="Paste your edited article text here..."
              value={modifications || article?.body_long || ""}
              onChange={(e) => setModifications(e.target.value)}
            />
          </div>
        )}

        <div className="flex items-center gap-3 mt-4">
          <input
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-white/20 focus:outline-none focus:border-green-500 text-sm"
            placeholder="Reviewer name"
            value={reviewer}
            onChange={(e) => setReviewer(e.target.value)}
          />
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex items-center gap-2 bg-green-500 hover:bg-green-400 disabled:opacity-50 text-black font-black px-6 py-2.5 rounded-xl text-sm transition-colors"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            Submit Decision
          </button>
        </div>
      </div>
    </div>
  );
}
