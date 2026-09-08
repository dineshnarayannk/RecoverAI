"use client";

import React, { useState } from "react";
import { AIDecisionItem } from "@/types/recovery";
import { RecommendedAction } from "@prisma/client";
import {
  Sparkles,
  Bot,
  CheckCircle2,
  Clock,
  MessageSquare,
  AlertCircle,
  RefreshCw,
  Copy,
  Check,
} from "lucide-react";

interface AIAnalysisCardProps {
  caseId: string;
  initialDecisions: AIDecisionItem[];
}

function formatAction(action: RecommendedAction) {
  switch (action) {
    case "CREATE_PAYMENT_LINK":
      return "Razorpay Payment Link";
    case "SEND_REMINDER":
      return "Automated Reminder";
    case "HUMAN_REVIEW":
      return "Manual Finance Review";
    case "RETRY_PAYMENT":
      return "Autonomous Retry";
    default:
      return action;
  }
}

function formatTiming(timing: string) {
  switch (timing) {
    case "IMMEDIATELY":
      return "Immediate (within 2 hours)";
    case "WITHIN_24_HOURS":
      return "Next Business Day (within 24 hrs)";
    case "IN_2_DAYS":
      return "Scheduled (in 48 hours)";
    case "MANUAL_REVIEW":
      return "Pending Manual Review";
    default:
      return timing;
  }
}

export function AIAnalysisCard({ caseId, initialDecisions }: AIAnalysisCardProps) {
  const [decisions, setDecisions] = useState<AIDecisionItem[]>(initialDecisions);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const latestDecision = decisions.length > 0 ? decisions[0] : null;

  const handleRunAIAnalysis = async () => {
    try {
      setIsLoading(true);
      setErrorMessage(null);

      const res = await fetch(`/api/recovery-cases/${caseId}/ai-analysis`, {
        method: "POST",
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMessage(data.error || "AI analysis could not be completed. Please try again.");
        return;
      }

      if (data.aiDecision) {
        const formattedNew: AIDecisionItem = {
          id: data.aiDecision.id,
          recommendedAction: data.aiDecision.recommendedAction,
          recommendedTiming: data.aiDecision.recommendedTiming,
          confidence: data.aiDecision.confidence,
          reasoning: data.aiDecision.reasoning,
          generatedMessage: data.aiDecision.generatedMessage,
          createdAt: data.aiDecision.createdAt,
        };
        setDecisions((prev) => [formattedNew, ...prev]);
      }
    } catch (err) {
      console.error("Error executing AI analysis:", err);
      setErrorMessage("Network error occurred while calling Gemini AI API.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyMessage = () => {
    if (latestDecision?.generatedMessage) {
      navigator.clipboard.writeText(latestDecision.generatedMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="rounded-2xl border border-teal-500/30 bg-gradient-to-br from-teal-500/10 via-slate-900 to-slate-950 p-6 backdrop-blur-xl shadow-xl space-y-5">
      {/* Header & Trigger */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/20 text-teal-300 border border-teal-500/30 shadow-md shadow-teal-500/10">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <span>Gemini AI Recovery Decision Agent</span>
              <span className="rounded-full bg-teal-500/10 border border-teal-500/30 px-2 py-0.5 text-[10px] font-mono text-teal-300 uppercase">
                Gemini 2.5 Flash
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Autonomous reasoning, timing optimization, and outreach messaging
            </p>
          </div>
        </div>

        <button
          onClick={handleRunAIAnalysis}
          disabled={isLoading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-400 px-4 py-2 text-xs font-bold text-slate-950 hover:from-teal-400 hover:to-emerald-300 transition-all shadow-md shadow-teal-500/20 disabled:opacity-50 shrink-0"
        >
          {isLoading ? (
            <>
              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
              <span>Analyzing opportunity...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5" />
              <span>{latestDecision ? "Re-Analyze with AI" : "Analyze with AI"}</span>
            </>
          )}
        </button>
      </div>

      {/* Error Banner */}
      {errorMessage && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-300 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-amber-400 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Main AI Decision Content */}
      {latestDecision ? (
        <div className="space-y-5">
          {/* Metrics Row: Action, Confidence, Timing */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl bg-slate-950/60 p-3.5 border border-slate-800">
              <span className="text-slate-400 text-[11px] uppercase tracking-wider block">
                AI Recommendation
              </span>
              <span className="text-teal-300 font-bold text-sm block mt-1">
                {formatAction(latestDecision.recommendedAction)}
              </span>
            </div>

            <div className="rounded-xl bg-slate-950/60 p-3.5 border border-slate-800">
              <span className="text-slate-400 text-[11px] uppercase tracking-wider block">
                Confidence Score
              </span>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-emerald-400 font-mono font-extrabold text-sm">
                  {Math.round(latestDecision.confidence * 100)}%
                </span>
                <span className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded">
                  High Confidence
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-slate-950/60 p-3.5 border border-slate-800">
              <span className="text-slate-400 text-[11px] uppercase tracking-wider block">
                Recommended Timing
              </span>
              <span className="text-slate-200 font-semibold text-xs block mt-1">
                {formatTiming(latestDecision.recommendedTiming)}
              </span>
            </div>
          </div>

          {/* AI Reasoning */}
          <div className="rounded-xl bg-slate-950/60 p-4 border border-slate-800 space-y-2">
            <span className="text-xs font-bold text-teal-300 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-teal-400" />
              AI Strategic Reasoning
            </span>
            <p className="text-xs text-slate-300 leading-relaxed">
              {latestDecision.reasoning}
            </p>
          </div>

          {/* Customer Outreach Message Template */}
          {latestDecision.generatedMessage && (
            <div className="rounded-xl bg-slate-950/80 p-4 border border-teal-500/20 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <MessageSquare className="h-3.5 w-3.5 text-teal-400" />
                  Generated Customer Outreach Template
                </span>
                <button
                  onClick={handleCopyMessage}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-white transition-colors bg-slate-900 hover:bg-slate-800 border border-slate-700 px-2 py-1 rounded"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy Template</span>
                    </>
                  )}
                </button>
              </div>

              <div className="font-mono text-xs text-slate-300 bg-slate-900 p-3 rounded-lg border border-slate-800 whitespace-pre-wrap leading-relaxed">
                {latestDecision.generatedMessage}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-xl bg-slate-950/40 p-8 text-center border border-slate-800">
          <Bot className="h-8 w-8 text-slate-500 mx-auto mb-2" />
          <h4 className="text-sm font-bold text-white">No AI decision generated yet</h4>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
            Click <strong>&quot;Analyze with AI&quot;</strong> above to trigger Google Gemini AI analysis and generate strategic recommendations and customer outreach messaging.
          </p>
        </div>
      )}
    </div>
  );
}
