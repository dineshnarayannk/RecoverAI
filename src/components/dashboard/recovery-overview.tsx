import React from "react";
import {
  RecoveryOverviewItem,
  RecoveryLevelType,
  RecoveryCaseStatusType,
  RecommendedActionType,
} from "@/types/dashboard";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  ShieldAlert,
  Sparkles,
} from "lucide-react";

interface RecoveryOverviewProps {
  cases: RecoveryOverviewItem[];
}

function formatCurrency(amount: number, currency: string = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

function getScoreBadgeClass(score: number) {
  if (score >= 80) {
    return "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
  }
  if (score >= 50) {
    return "bg-amber-500/10 text-amber-400 border-amber-500/30";
  }
  return "bg-rose-500/10 text-rose-400 border-rose-500/30";
}

function getLevelBadgeClass(level: RecoveryLevelType) {
  switch (level) {
    case "HIGH":
      return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
    case "MEDIUM":
      return "bg-amber-500/15 text-amber-300 border-amber-500/30";
    case "LOW":
      return "bg-slate-800 text-slate-300 border-slate-700";
    default:
      return "bg-slate-800 text-slate-400";
  }
}

function getStatusBadge(status: RecoveryCaseStatusType) {
  switch (status) {
    case "OPEN":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-xs font-medium text-cyan-300">
          <Clock className="h-3 w-3 text-cyan-400" />
          Open
        </span>
      );
    case "IN_PROGRESS":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-xs font-medium text-indigo-300">
          <Sparkles className="h-3 w-3 text-indigo-400" />
          In Progress
        </span>
      );
    case "RECOVERED":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
          <CheckCircle2 className="h-3 w-3 text-emerald-400" />
          Recovered
        </span>
      );
    case "ESCALATED":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-300">
          <AlertCircle className="h-3 w-3 text-amber-400" />
          Escalated
        </span>
      );
    case "FAILED":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 text-xs font-medium text-rose-300">
          <ShieldAlert className="h-3 w-3 text-rose-400" />
          Failed
        </span>
      );
    default:
      return null;
  }
}

function formatRecommendedAction(action: RecommendedActionType) {
  switch (action) {
    case "CREATE_PAYMENT_LINK":
      return "Razorpay Payment Link";
    case "SEND_REMINDER":
      return "Automated Email Reminder";
    case "HUMAN_REVIEW":
      return "Manual Finance Review";
    case "RETRY_PAYMENT":
      return "Autonomous Payment Retry";
    default:
      return action;
  }
}

export function RecoveryOverview({ cases }: RecoveryOverviewProps) {
  if (!cases || cases.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-12 text-center backdrop-blur-xl">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-800 text-slate-400 border border-slate-700">
          <Sparkles className="h-6 w-6 text-slate-400" />
        </div>
        <h3 className="mt-4 text-base font-bold text-white">No recovery cases yet</h3>
        <p className="mt-1 text-sm text-slate-400 max-w-md mx-auto">
          When customer payments fail or require recovery intervention, active recovery cases will automatically appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-xl overflow-hidden shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800/80 px-6 py-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <span>Recovery Cases Overview</span>
            <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-xs font-mono text-emerald-400">
              {cases.length} Active
            </span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time AI probability scoring and recommended recovery paths
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-300">
          <thead className="bg-slate-950/60 text-xs uppercase tracking-wider text-slate-400 border-b border-slate-800/80">
            <tr>
              <th className="px-6 py-3.5 font-semibold">Customer</th>
              <th className="px-6 py-3.5 font-semibold">Amount</th>
              <th className="px-6 py-3.5 font-semibold">Score</th>
              <th className="px-6 py-3.5 font-semibold">Priority</th>
              <th className="px-6 py-3.5 font-semibold">Status</th>
              <th className="px-6 py-3.5 font-semibold">Recommended Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {cases.map((item) => (
              <tr
                key={item.id}
                className="hover:bg-slate-800/40 transition-colors duration-150"
              >
                {/* Customer */}
                <td className="px-6 py-4">
                  <div className="font-semibold text-white">{item.customerName}</div>
                  {item.customerEmail && (
                    <div className="text-xs text-slate-400 truncate max-w-[180px]">
                      {item.customerEmail}
                    </div>
                  )}
                </td>

                {/* Amount */}
                <td className="px-6 py-4 font-mono font-bold text-slate-100">
                  {formatCurrency(item.amount, item.currency)}
                </td>

                {/* Recovery Score */}
                <td className="px-6 py-4">
                  <span
                    className={`inline-flex items-center font-mono font-extrabold text-xs px-2.5 py-1 rounded-lg border ${getScoreBadgeClass(
                      item.recoveryScore
                    )}`}
                  >
                    {item.recoveryScore}%
                  </span>
                </td>

                {/* Recovery Level */}
                <td className="px-6 py-4">
                  <span
                    className={`inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded border uppercase tracking-wider ${getLevelBadgeClass(
                      item.recoveryLevel
                    )}`}
                  >
                    {item.recoveryLevel}
                  </span>
                </td>

                {/* Status */}
                <td className="px-6 py-4">{getStatusBadge(item.status)}</td>

                {/* Recommended Action */}
                <td className="px-6 py-4">
                  <div className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                    <span>{formatRecommendedAction(item.recommendedAction)}</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
