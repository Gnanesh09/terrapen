"use client";

import { useState } from "react";
import {
  CheckCircle,
  XCircle,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Loader2,
} from "lucide-react";

interface Props {
  data: any;
  article: any;
  onApprove: (feedback?: string) => void;
  onReject: () => void;
}

export default function ApprovalGate({
  data,
  article,
  onApprove,
  onReject,
}: Props) {
  const [feedback, setFeedback] = useState("");
  const [showDraft, setShowDraft] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [submitting, setSubmitting] = useState(false); // ← NEW

  const handleApprove = async () => {
    if (submitting) return; // ← block double click
    setSubmitting(true);
    await onApprove(feedback || undefined);
  };

  const handleReject = async () => {
    if (submitting) return;
    setSubmitting(true);
    await onReject();
  };

  return (
    <div className="border border-yellow-500/40 bg-yellow-500/5 rounded-2xl overflow-hidden">
      {/* Gate Header */}
      <div className="px-5 py-4 border-b border-yellow-500/20">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xl">⏸</span>
          <span className="text-sm font-black text-yellow-400 uppercase tracking-widest">
            Human Review Required
          </span>
        </div>
        <p className="text-gray-400 text-sm">{data?.message}</p>
      </div>

      {/* Draft Preview Toggle */}
      {article && (
        <div className="border-b border-yellow-500/10">
          <button
            onClick={() => setShowDraft(!showDraft)}
            className="w-full flex items-center justify-between px-5 py-3 hover:bg-white/5 transition-colors text-left"
          >
            <span className="text-sm font-semibold text-gray-300">
              📄 {article.headline || "View Draft"}
            </span>
            {showDraft ? (
              <ChevronUp className="w-4 h-4 text-gray-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-500" />
            )}
          </button>

          {showDraft && (
            <div className="px-5 pb-4 space-y-3">
              {article.body_short && (
                <div className="bg-gray-900 rounded-xl p-3">
                  <p className="text-xs font-bold text-gray-500 mb-1">
                    SUMMARY
                  </p>
                  <p className="text-gray-300 text-sm">{article.body_short}</p>
                </div>
              )}
              {article.body_bullets?.length > 0 && (
                <ul className="space-y-1">
                  {article.body_bullets.map((b: string, i: number) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-sm text-gray-400"
                    >
                      <span className="text-yellow-500 mt-0.5">•</span>
                      {b}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}

      {/* Feedback section — always visible */}
      <div className="px-5 py-4 border-b border-yellow-500/10">
        <div className="flex items-center gap-2 mb-2">
          <MessageSquare className="w-4 h-4 text-gray-500" />
          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">
            Request Changes (optional)
          </span>
        </div>
        <textarea
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          placeholder="e.g. Focus more on middle class EMI savings, add specific data points, make tone simpler..."
          rows={3}
          className="w-full bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-yellow-500 resize-none"
        />
        {feedback && (
          <p className="text-xs text-yellow-400 mt-1">
            ✏️ Writer will revise based on your feedback before continuing
          </p>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 px-5 py-4">
        <button
          onClick={handleApprove}
          disabled={submitting}
          className="flex-1 flex items-center justify-center gap-2 bg-green-600 hover:bg-green-500 disabled:bg-green-900 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition-colors"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Processing...
            </>
          ) : (
            <>
              <CheckCircle className="w-4 h-4" />{" "}
              {feedback ? "Approve with Feedback" : "Approve & Continue"}
            </>
          )}
        </button>
        <button
          onClick={handleReject}
          disabled={submitting}
          className="flex items-center justify-center gap-2 bg-red-600/20 hover:bg-red-600/40 disabled:opacity-50 text-red-400 font-bold py-3 px-4 rounded-xl transition-colors border border-red-500/30"
        >
          <XCircle className="w-4 h-4" />
          Reject
        </button>
      </div>
    </div>
  );
}
