"use client";

import React, { useState, useEffect } from "react";
import { RecommendedAction, RecoveryLevel } from "@prisma/client";
import {
  Bot,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  Play,
  CheckCircle2,
  RefreshCw,
  ExternalLink,
  Copy,
  Check,
  Lock,
} from "lucide-react";

interface AutomationDecisionData {
  caseId: string;
  action: "CREATE_PAYMENT_LINK" | "SEND_REMINDER" | "HUMAN_REVIEW" | "NO_ACTION";
  score: number;
  level: RecoveryLevel;
  aiRecommendation: RecommendedAction;
  confidence: number;
  requiresHumanApproval: boolean;
  isEligible: boolean;
  reason: string;
  executionStatus: "NOT_ELIGIBLE" | "READY" | "PENDING_APPROVAL" | "EXECUTED" | "COMPLETED";
  existingPaymentLinkId?: string | null;
  existingPaymentLinkUrl?: string | null;
  aiReasoning?: string | null;
  generatedOutreachMessage?: string | null;
}

interface RecoveryAutomationCardProps {
  caseId: string;
  initialDecision?: AutomationDecisionData | null;
}

export function RecoveryAutomationCard({
  caseId,
  initialDecision,
}: RecoveryAutomationCardProps) {
  const [decision, setDecision] = useState<AutomationDecisionData | null>(
    initialDecision || null
  );
  const [isLoading, setIsLoading] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const fetchAutomationDecision = React.useCallback(async () => {
    try {
      setIsLoading(true);
      setErrorMsg(null);
      const res = await fetch(`/api/recovery-cases/${caseId}/automate`, {
        method: "GET",
      });
      const data = await res.json();
      if (res.ok && data.success && data.decision) {
        setDecision(data.decision);
      }
    } catch (err) {
      console.error("Error fetching automation decision:", err);
    } finally {
      setIsLoading(false);
    }
  }, [caseId]);

  // Fetch automation decision on mount if not provided initially
  useEffect(() => {
    if (!decision) {
      fetchAutomationDecision();
    }
  }, [decision, fetchAutomationDecision]);

  const handleExecuteAction = async () => {
    try {
      setIsExecuting(true);
      setErrorMsg(null);
      const res = await fetch(`/api/recovery-cases/${caseId}/automate`, {
        method: "POST",
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Failed to execute recovery action.");
        return;
      }

      if (data.decision) {
        setDecision(data.decision);
      }
    } catch (err) {
      console.error("Error executing recovery action:", err);
      setErrorMsg("Network error occurred while executing recovery action.");
    } finally {
      setIsExecuting(false);
    }
  };

  const handleCopyLink = () => {
    if (decision?.existingPaymentLinkUrl) {
      navigator.clipboard.writeText(decision.existingPaymentLinkUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (isLoading && !decision) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-xl animate-pulse flex items-center justify-center py-10">
        <RefreshCw className="h-5 w-5 animate-spin text-emerald-400 mr-2" />
        <span className="text-xs text-slate-400 font-medium">
          Evaluating AI Recovery Automation Rules...
        </span>
      </div>
    );
  }

  if (!decision) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-indigo-500/30 bg-slate-900/60 p-6 backdrop-blur-xl shadow-xl space-y-5">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-4 gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-white flex items-center gap-2">
              <span>AI RECOVERY AUTOMATION</span>
            </h3>
            <p className="text-xs text-slate-400">
              Deterministic rule engine combining scoring, history & Gemini AI recommendations
            </p>
          </div>
        </div>

        {/* Status Badge */}
        <div>
          {decision.executionStatus === "COMPLETED" ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" />
              RECOVERY COMPLETED
            </span>
          ) : decision.executionStatus === "EXECUTED" ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <CheckCircle2 className="h-3.5 w-3.5" />
              ACTION EXECUTED
            </span>
          ) : decision.requiresHumanApproval ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 border border-amber-500/30 text-amber-300">
              <AlertTriangle className="h-3.5 w-3.5" />
              HUMAN REVIEW REQUIRED
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              AUTOMATION READY
            </span>
          )}
        </div>
      </div>

      {/* Error Alert */}
      {errorMsg && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-300 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-950/60 p-4 rounded-xl border border-slate-800 text-xs">
        <div>
          <span className="text-slate-400 block font-medium">Recovery Score</span>
          <span className="text-sm font-bold text-white font-mono mt-0.5 block">
            {decision.score}/100
          </span>
          <span
            className={`text-[10px] font-semibold uppercase ${
              decision.level === "HIGH"
                ? "text-emerald-400"
                : decision.level === "MEDIUM"
                ? "text-amber-400"
                : "text-rose-400"
            }`}
          >
            {decision.level} Priority
          </span>
        </div>

        <div>
          <span className="text-slate-400 block font-medium">AI Recommendation</span>
          <span className="text-xs font-bold text-indigo-300 mt-0.5 block truncate">
            {decision.aiRecommendation}
          </span>
          <span className="text-[10px] text-slate-500">Gemini 2.5 Flash</span>
        </div>

        <div>
          <span className="text-slate-400 block font-medium">AI Confidence</span>
          <span className="text-sm font-bold text-emerald-400 font-mono mt-0.5 block">
            {decision.confidence}%
          </span>
          <span className="text-[10px] text-slate-500">
            {decision.confidence >= 80 ? "High Certainty" : "Gated Safety"}
          </span>
        </div>

        <div>
          <span className="text-slate-400 block font-medium">Final Decision</span>
          <span className="text-xs font-extrabold text-white mt-0.5 block">
            {decision.action}
          </span>
          <span className="text-[10px] text-slate-400">
            {decision.requiresHumanApproval ? "Manual Gate" : "Auto Eligible"}
          </span>
        </div>
      </div>

      {/* Reason Box */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-300 flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
            Automation Safety & Rule Rationale
          </span>
          <span className="text-[11px] font-mono text-slate-500">
            Rule Engine v1.0
          </span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed font-sans">
          {decision.reason}
        </p>
      </div>

      {/* Action Execution Section */}
      <div className="pt-2">
        {decision.existingPaymentLinkUrl ? (
          <div className="rounded-xl bg-slate-950/80 p-4 border border-cyan-500/20 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-cyan-400" />
                Active Razorpay Checkout Payment Link
              </span>
            </div>
            <div className="font-mono text-xs text-slate-200 bg-slate-900 p-2.5 rounded-lg border border-slate-800 truncate">
              {decision.existingPaymentLinkUrl}
            </div>
            <div className="flex items-center gap-3">
              <a
                href={decision.existingPaymentLinkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 px-4 py-2 text-xs font-bold transition-colors"
              >
                <span>Open Checkout Link</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <button
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 text-xs font-semibold transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ) : decision.executionStatus === "COMPLETED" || decision.action === "NO_ACTION" ? (
          <div className="rounded-xl bg-slate-950/40 p-3.5 border border-slate-800 text-xs text-slate-400 flex items-center gap-2">
            <Lock className="h-4 w-4 text-slate-500 shrink-0" />
            <span>{decision.reason}</span>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-1">
            <div className="text-xs text-slate-400">
              {decision.requiresHumanApproval
                ? "Human approval required before dispatching recovery action."
                : "Eligible for immediate single-click automated execution."}
            </div>

            <button
              onClick={handleExecuteAction}
              disabled={isExecuting}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-extrabold transition-all shadow-md shrink-0 ${
                decision.action === "CREATE_PAYMENT_LINK"
                  ? "bg-gradient-to-r from-indigo-500 to-emerald-400 hover:from-indigo-400 hover:to-emerald-300 text-slate-950 shadow-indigo-500/20"
                  : decision.action === "SEND_REMINDER"
                  ? "bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/20"
                  : "bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20"
              } disabled:opacity-50`}
            >
              {isExecuting ? (
                <>
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  <span>Executing Action...</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Execute Recovery Action</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
