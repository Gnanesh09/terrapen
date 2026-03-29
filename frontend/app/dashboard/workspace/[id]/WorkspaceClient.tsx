"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  CheckCircle,
  Circle,
  Loader2,
  XCircle,
  AlertTriangle,
  Send,
  ChevronRight,
} from "lucide-react";
import ApprovalGate from "./ApprovalGate";
import ArticlePreview from "./ArticlePreview";

const AGENTS = ["researcher", "writer", "translator", "compliance"];

const AGENT_LABELS: Record<string, { label: string; emoji: string }> = {
  researcher: { label: "Researcher", emoji: "🔍" },
  writer: { label: "Writer", emoji: "✍️" },
  translator: { label: "Translator", emoji: "🌐" },
  compliance: { label: "Compliance", emoji: "🛡️" },
};

type AgentStatus = "waiting" | "running" | "done" | "interrupted" | "failed";

interface AgentEvent {
  agent: string;
  status: AgentStatus;
  message: string;
  timestamp: string;
}

interface PipelineState {
  current_step: string;
  status: string;
  interrupted: boolean;
}

interface InterruptData {
  gate: string;
  message: string;
  article?: any;
}

export default function WorkspaceClient({
  pipelineId,
}: {
  pipelineId: string;
}) {
  const [events, setEvents] = useState<AgentEvent[]>([]);
  const [agentStatus, setAgentStatus] = useState<Record<string, AgentStatus>>(
    {},
  );
  const [pipelineState, setPipelineState] = useState<PipelineState | null>(
    null,
  );
  const [interrupt, setInterrupt] = useState<InterruptData | null>(null);
  const [steerMsg, setSteerMsg] = useState("");
  const [injected, setInjected] = useState(false);
  const [done, setDone] = useState(false);
  const [article, setArticle] = useState<any>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const wsRef = useRef<WebSocket | null>(null);
  useEffect(() => {
    // fetch initial state first
    fetch(`http://localhost:8000/workspace/${pipelineId}/state`)
      .then((r) => r.json())
      .then((s) => {
        if (s.events) {
          setEvents(s.events);
          const statusMap: Record<string, AgentStatus> = {};
          s.events.forEach((e: AgentEvent) => {
            statusMap[e.agent] = e.status;
          });
          setAgentStatus(statusMap);
        }
        if (s.article) setArticle(s.article);
        if (s.status === "completed") setDone(true);
        if (s.interrupted) {
          setInterrupt({
            gate: "writer_review",
            message: "Writer finished. Review and approve to continue.",
            article: s.article,
          });
        }
      });

    // WebSocket with auto-reconnect
    let ws: WebSocket;
    let retries = 0;

    const connect = () => {
      ws = new WebSocket(`ws://localhost:8000/workspace/ws/${pipelineId}`);
      wsRef.current = ws;

      ws.onmessage = (e) => {
        const msg = JSON.parse(e.data);
        if (msg.type === "waiting") return; // ignore waiting pings

        if (msg.type === "event") {
          const evt: AgentEvent = msg.data;
          setEvents((prev) => [...prev, evt]);
          setAgentStatus((prev) => ({ ...prev, [evt.agent]: evt.status }));
        }
        if (msg.type === "state") setPipelineState(msg);
        if (msg.type === "interrupt") {
          setInterrupt(msg.data);
          if (msg.data?.article) setArticle(msg.data.article);
        }
        if (msg.type === "done") {
          setDone(true);
          setInterrupt(null);
          fetch(`http://localhost:8000/workspace/${pipelineId}/state`)
            .then((r) => r.json())
            .then((s) => {
              if (s.article) setArticle(s.article);
            });
        }
      };

      ws.onerror = () => {
        if (retries < 5) {
          retries++;
          setTimeout(connect, 1000 * retries); // exponential backoff
        }
      };

      ws.onclose = () => {
        if (retries < 5 && !done) {
          retries++;
          setTimeout(connect, 1000);
        }
      };
    };

    connect();
    return () => {
      retries = 99;
      ws?.close();
    }; // stop reconnect on unmount
  }, [pipelineId]);

  // Auto-scroll log
  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [events]);
  const [approving, setApproving] = useState(false);
  const handleApprove = async (feedback?: string) => {
    if (approving) return; // ← guard
    setApproving(true);
    setInterrupt(null);
    await fetch(`http://localhost:8000/workspace/${pipelineId}/approve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(feedback ? { feedback } : {}),
    });
  };

  const handleReject = async () => {
    if (approving) return;
    setApproving(true);
    setInterrupt(null);
    await fetch(`http://localhost:8000/workspace/${pipelineId}/approve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reject" }),
    });
  };

  const handleInject = async () => {
    if (!steerMsg.trim()) return;
    await fetch(`http://localhost:8000/workspace/${pipelineId}/inject`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: steerMsg }),
    });
    setSteerMsg("");
    setInjected(true);
    setTimeout(() => setInjected(false), 3000);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-black tracking-tight">
              ⚡ ZOOFLY WORKSPACE
            </h1>
            <p className="text-gray-500 text-xs mt-1 font-mono">{pipelineId}</p>
          </div>
          <div
            className={`px-3 py-1 rounded-full text-xs font-bold ${
              done
                ? "bg-green-500/20 text-green-400"
                : interrupt
                  ? "bg-yellow-500/20 text-yellow-400"
                  : "bg-blue-500/20 text-blue-400"
            }`}
          >
            {done
              ? "✅ COMPLETED"
              : interrupt
                ? "⏸ AWAITING REVIEW"
                : "🔵 RUNNING"}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* LEFT — Agent Timeline */}
          <div className="lg:col-span-1 space-y-3">
            <h2 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">
              Agent Pipeline
            </h2>

            {AGENTS.map((agent, i) => {
              const status = agentStatus[agent] || "waiting";
              const meta = AGENT_LABELS[agent];
              const isActive = pipelineState?.current_step === agent;

              return (
                <div key={agent}>
                  <div
                    className={`rounded-2xl p-4 border transition-all duration-300 ${
                      status === "running"
                        ? "border-blue-500/50 bg-blue-500/10"
                        : status === "done"
                          ? "border-green-500/30 bg-green-500/5"
                          : status === "interrupted"
                            ? "border-yellow-500/50 bg-yellow-500/10"
                            : status === "failed"
                              ? "border-red-500/30 bg-red-500/5"
                              : "border-gray-800 bg-gray-900"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {/* Status icon */}
                      <div className="flex-shrink-0">
                        {status === "running" && (
                          <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />
                        )}
                        {status === "done" && (
                          <CheckCircle className="w-5 h-5 text-green-400" />
                        )}
                        {status === "interrupted" && (
                          <AlertTriangle className="w-5 h-5 text-yellow-400" />
                        )}
                        {status === "failed" && (
                          <XCircle className="w-5 h-5 text-red-400" />
                        )}
                        {status === "waiting" && (
                          <Circle className="w-5 h-5 text-gray-600" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-base">{meta.emoji}</span>
                          <span className="text-sm font-bold text-white">
                            {meta.label}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5 capitalize">
                          {status === "waiting" ? "Queued" : status}
                        </p>
                      </div>
                    </div>

                    {/* Progress bar for running */}
                    {status === "running" && (
                      <div className="mt-3 h-1 bg-gray-800 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 rounded-full animate-pulse w-2/3" />
                      </div>
                    )}
                  </div>

                  {/* Connector */}
                  {i < AGENTS.length - 1 && (
                    <div className="flex justify-center my-1">
                      <ChevronRight className="w-4 h-4 text-gray-700 rotate-90" />
                    </div>
                  )}
                </div>
              );
            })}

            {/* Steer Input */}
            {!done && (
              <div className="mt-6">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">
                  💬 Steer Agent
                </p>
                <div className="flex gap-2">
                  <input
                    value={steerMsg}
                    onChange={(e) => setSteerMsg(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleInject()}
                    placeholder="e.g. focus on middle class..."
                    className="flex-1 bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500"
                  />
                  <button
                    onClick={handleInject}
                    className="bg-blue-600 hover:bg-blue-500 rounded-xl px-3 py-2 transition-colors"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
                {injected && (
                  <p className="text-xs text-green-400 mt-1">
                    ✅ Instruction injected
                  </p>
                )}
              </div>
            )}
          </div>

          {/* RIGHT — Live Log + Gate + Article */}
          <div className="lg:col-span-2 space-y-6">
            {/* Live Event Log */}
            <div>
              <h2 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">
                Live Log
              </h2>
              <div
                ref={logRef}
                className="bg-gray-900 border border-gray-800 rounded-2xl p-4 h-64 overflow-y-auto font-mono text-xs space-y-1"
              >
                {events.length === 0 && (
                  <p className="text-gray-600">
                    Waiting for pipeline to start...
                  </p>
                )}
                {events.map((evt, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <span className="text-gray-600 flex-shrink-0">
                      {new Date(evt.timestamp).toLocaleTimeString()}
                    </span>
                    <span
                      className={`font-bold flex-shrink-0 ${
                        evt.agent === "researcher"
                          ? "text-purple-400"
                          : evt.agent === "writer"
                            ? "text-blue-400"
                            : evt.agent === "translator"
                              ? "text-cyan-400"
                              : evt.agent === "compliance"
                                ? "text-orange-400"
                                : "text-gray-400"
                      }`}
                    >
                      {evt.agent.toUpperCase()}
                    </span>
                    <span className="text-gray-300">{evt.message}</span>
                  </div>
                ))}
                {!done && events.length > 0 && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    <span>Processing...</span>
                  </div>
                )}
              </div>
            </div>

            {/* Approval Gate */}
            {interrupt && (
              <ApprovalGate
                data={interrupt}
                article={article}
                onApprove={handleApprove}
                onReject={handleReject}
              />
            )}

            {/* Final Article Preview */}
            {done && article && (
              <ArticlePreview article={article} pipelineId={pipelineId} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
