"use client";

import React, { useState } from "react";
import Link from "next/link";
import { RecoveryCaseDetailsData, ScoreBreakdown } from "@/types/recovery";
import { RecoveryStatusBadge } from "./recovery-status";
import { RecoveryLevelBadge } from "./recovery-level";
import { RecoveryScoreCard } from "./recovery-score";
import { ScoreBreakdownView } from "./score-breakdown";
import { AIAnalysisCard } from "./ai-analysis-card";
import { PaymentLinkCard } from "./payment-link-card";
import { RecoveryAutomationCard } from "./recovery-automation-card";
import { OutreachCard } from "./outreach-card";
import { RecoveryCaseStatus } from "@prisma/client";
import {
  ArrowLeft,
  Sparkles,
  User,
  CreditCard,
  ExternalLink,
  ShieldAlert,
  Clock,
} from "lucide-react";

interface RecoveryCaseDetailsProps {
  recoveryCase: RecoveryCaseDetailsData;
}

function formatCurrency(amount: number, currency: string = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

import { formatDate } from "@/lib/utils/date";

export function RecoveryCaseDetails({ recoveryCase: initialData }: RecoveryCaseDetailsProps) {
  const [rc, setRc] = useState<RecoveryCaseDetailsData>(initialData);
  const [breakdown, setBreakdown] = useState<ScoreBreakdown | undefined>(
    initialData.scoreBreakdown
  );
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isCalculatingScore, setIsCalculatingScore] = useState(false);

  const handleStatusUpdate = async (newStatus: string) => {
    try {
      setIsUpdatingStatus(true);
      const res = await fetch(`/api/recovery-cases/${rc.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        const updated = await res.json();
        setRc((prev) => ({ ...prev, status: updated.status }));
      }
    } catch (err) {
      console.error("Error updating recovery case status:", err);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleRecalculateScore = async () => {
    try {
      setIsCalculatingScore(true);
      const res = await fetch(`/api/recovery-cases/${rc.id}/score`, {
        method: "POST",
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.score) {
          setBreakdown(data.score);
          setRc((prev) => ({
            ...prev,
            recoveryScore: data.score.value,
            recoveryLevel: data.score.level,
            recommendedAction: data.score.recommendedAction,
          }));
        }
      }
    } catch (err) {
      console.error("Error calculating score:", err);
    } finally {
      setIsCalculatingScore(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Back Link */}
      <div>
        <Link
          href="/dashboard/recovery"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Recovery Opportunities</span>
        </Link>

        {/* Hero Header Card */}
        <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/60 p-6 sm:p-8 backdrop-blur-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <RecoveryStatusBadge status={rc.status} />
                <RecoveryLevelBadge level={rc.recoveryLevel} />
                <span className="text-xs text-slate-500 font-mono">
                  Case ID: {rc.id}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-baseline gap-3">
                <span>{formatCurrency(rc.paymentAmount, rc.currency)}</span>
                <span className="text-xs font-normal text-slate-400">
                  Target Recovery Value
                </span>
              </h1>

              <p className="mt-2 text-xs text-slate-400">
                Customer:{" "}
                <Link
                  href={`/dashboard/customers/${rc.customerId}`}
                  className="text-emerald-400 font-semibold hover:underline inline-flex items-center gap-1"
                >
                  {rc.customerName}
                  <ExternalLink className="h-3 w-3" />
                </Link>
              </p>
            </div>

            {/* Status Switcher & Re-score Action */}
            <div className="flex flex-col items-start sm:items-end gap-3 shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 font-medium">Status:</span>
                <select
                  value={rc.status}
                  onChange={(e) => handleStatusUpdate(e.target.value)}
                  disabled={isUpdatingStatus}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white font-semibold focus:border-emerald-500 focus:outline-none disabled:opacity-50"
                >
                  <option value={RecoveryCaseStatus.OPEN}>OPEN</option>
                  <option value={RecoveryCaseStatus.IN_PROGRESS}>IN_PROGRESS</option>
                  <option value={RecoveryCaseStatus.ESCALATED}>ESCALATED</option>
                  <option value={RecoveryCaseStatus.RECOVERED}>RECOVERED</option>
                  <option value={RecoveryCaseStatus.FAILED}>FAILED</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Top Hero Cards Row: Recovery Score & Recommended Action */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1">
          <RecoveryScoreCard
            score={rc.recoveryScore}
            level={rc.recoveryLevel}
            recommendedAction={rc.recommendedAction}
          />
        </div>

        <div className="md:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Rule-Based Scoring Strategy
              </span>
              <span className="text-[11px] font-mono bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20">
                Explainable Engine
              </span>
            </div>
            <h3 className="mt-2 text-lg font-bold text-white">
              Preliminary Recommended Action:{" "}
              <span className="text-emerald-400">{rc.recommendedAction}</span>
            </h3>
            <p className="mt-2 text-xs text-slate-300 leading-relaxed">
              Calculated dynamically using historical success rate, payment consistency, recency, first failure signals, and past payment amount ratios.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-400">
              Deterministic rule calculation &bull; No ML randomness
            </span>
            <button
              onClick={handleRecalculateScore}
              disabled={isCalculatingScore}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 transition-colors disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
              <span>{isCalculatingScore ? "Evaluating..." : "Recalculate Score"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* AI Recovery Automation Component */}
      <RecoveryAutomationCard caseId={rc.id} />

      {/* AI Customer Outreach Component */}
      <OutreachCard caseId={rc.id} />

      {/* Gemini AI Analysis Component */}
      <AIAnalysisCard caseId={rc.id} initialDecisions={rc.aiDecisions} />

      {/* Razorpay Test Mode Payment Recovery Link Card */}
      <PaymentLinkCard
        caseId={rc.id}
        recommendedAction={rc.recommendedAction}
        initialActions={rc.recoveryActions || []}
        paymentStatus={rc.paymentStatus}
      />

      {/* Score Breakdown Section */}
      {breakdown && (
        <ScoreBreakdownView
          breakdown={breakdown}
          onRecalculate={handleRecalculateScore}
          isCalculating={isCalculatingScore}
        />
      )}

      {/* 2-Column Section: Profile Details & Timeline */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column: Customer & Payment Metadata */}
        <div className="lg:col-span-2 space-y-6">
          {/* Customer Metadata */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-xl shadow-xl space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <User className="h-4 w-4 text-emerald-400" />
              <span>Customer Profile</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block">Name</span>
                <span className="font-semibold text-white block mt-0.5">
                  {rc.customerName}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Email</span>
                <span className="text-slate-300 block mt-0.5">
                  {rc.customerEmail || "—"}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Phone</span>
                <span className="text-slate-300 font-mono block mt-0.5">
                  {rc.customerPhone || "—"}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Customer ID</span>
                <span className="text-slate-400 font-mono block mt-0.5 truncate">
                  {rc.customerId}
                </span>
              </div>
            </div>
          </div>

          {/* Payment Metadata */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-xl shadow-xl space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <CreditCard className="h-4 w-4 text-cyan-400" />
              <span>Associated Transaction Metadata</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block">Amount</span>
                <span className="font-mono font-bold text-white text-sm block mt-0.5">
                  {formatCurrency(rc.paymentAmount, rc.currency)}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Payment Date</span>
                <span suppressHydrationWarning className="text-slate-300 font-mono block mt-0.5">
                  {formatDate(rc.paymentDate)}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Payment Method</span>
                <span className="text-slate-300 font-mono block mt-0.5">
                  {rc.paymentMethod || "Standard Gateway"}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">External Gateway ID</span>
                <span className="text-slate-400 font-mono block mt-0.5">
                  {rc.externalPaymentId || "—"}
                </span>
              </div>
              {rc.failureReason && (
                <div className="sm:col-span-2 rounded-xl border border-rose-500/20 bg-rose-500/5 p-3">
                  <span className="text-rose-300 font-semibold flex items-center gap-1">
                    <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
                    Failure Reason
                  </span>
                  <span className="text-rose-200 font-mono block mt-1">
                    {rc.failureReason}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Case Timeline */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-xl shadow-xl space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <Clock className="h-4 w-4 text-emerald-400" />
              <span>Case Activity Timeline</span>
            </h3>

            <div className="relative pl-6 space-y-4 text-xs before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
              <div className="relative">
                <div className="absolute -left-6 top-0.5 h-3.5 w-3.5 rounded-full bg-rose-500/20 border border-rose-500 text-rose-400 flex items-center justify-center">
                  <div className="h-1.5 w-1.5 rounded-full bg-rose-400" />
                </div>
                <div className="font-semibold text-white">Payment Failed</div>
                <div suppressHydrationWarning className="text-slate-400 font-mono text-[11px] mt-0.5">
                  {formatDate(rc.paymentDate)}
                </div>
              </div>

              <div className="relative">
                <div className="absolute -left-6 top-0.5 h-3.5 w-3.5 rounded-full bg-emerald-500/20 border border-emerald-500 text-emerald-400 flex items-center justify-center">
                  <div className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                </div>
                <div className="font-semibold text-white">Recovery Case Opened</div>
                <div suppressHydrationWarning className="text-slate-400 font-mono text-[11px] mt-0.5">
                  {formatDate(rc.createdAt)}
                </div>
              </div>

              <div className="relative">
                <div className="absolute -left-6 top-0.5 h-3.5 w-3.5 rounded-full bg-indigo-500/20 border border-indigo-500 text-indigo-400 flex items-center justify-center">
                  <div className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
                </div>
                <div className="font-semibold text-indigo-300">
                  Scoring Engine Evaluated ({rc.recoveryScore}/100)
                </div>
                <div className="text-slate-400 font-mono text-[11px] mt-0.5">
                  Priority: {rc.recoveryLevel}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
