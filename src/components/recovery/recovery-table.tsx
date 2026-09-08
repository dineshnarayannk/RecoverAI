"use client";

import React from "react";
import Link from "next/link";
import { RecoveryCaseItem } from "@/types/recovery";
import { RecoveryStatusBadge } from "./recovery-status";
import { RecoveryLevelBadge } from "./recovery-level";
import { RecommendedAction, RecoveryCaseStatus, RecoveryLevel } from "@prisma/client";
import {
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Filter,
  ShieldAlert,
} from "lucide-react";

interface RecoveryTableProps {
  cases: RecoveryCaseItem[];
  statusFilter: string;
  onStatusChange: (s: string) => void;
  levelFilter: string;
  onLevelChange: (l: string) => void;
  actionFilter: string;
  onActionChange: (a: string) => void;
  totalCount: number;
  page: number;
  totalPages: number;
  onPageChange: (p: number) => void;
}

function formatCurrency(amount: number, currency: string = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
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

function formatActionText(action: RecommendedAction) {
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

export function RecoveryTable({
  cases,
  statusFilter,
  onStatusChange,
  levelFilter,
  onLevelChange,
  actionFilter,
  onActionChange,
  totalCount,
  page,
  totalPages,
  onPageChange,
}: RecoveryTableProps) {
  return (
    <div className="space-y-4">
      {/* Filter Dropdowns Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 text-xs font-semibold text-slate-400">
            <Filter className="h-3.5 w-3.5" />
            <span>Filters:</span>
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value)}
            className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="ESCALATED">Escalated</option>
            <option value="RECOVERED">Recovered</option>
            <option value="FAILED">Failed</option>
          </select>

          {/* Level Filter */}
          <select
            value={levelFilter}
            onChange={(e) => onLevelChange(e.target.value)}
            className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
          >
            <option value="ALL">All Priority Levels</option>
            <option value="HIGH">High Priority</option>
            <option value="MEDIUM">Medium Priority</option>
            <option value="LOW">Low Priority</option>
          </select>

          {/* Recommended Action Filter */}
          <select
            value={actionFilter}
            onChange={(e) => onActionChange(e.target.value)}
            className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
          >
            <option value="ALL">All Recommended Actions</option>
            <option value="CREATE_PAYMENT_LINK">Create Payment Link</option>
            <option value="SEND_REMINDER">Send Reminder</option>
            <option value="HUMAN_REVIEW">Human Review</option>
            <option value="RETRY_PAYMENT">Retry Payment</option>
          </select>
        </div>

        <div className="text-xs text-slate-400 font-medium">
          Showing <span className="text-slate-200 font-bold">{cases.length}</span> of{" "}
          <span className="text-slate-200 font-bold">{totalCount}</span> opportunities
        </div>
      </div>

      {/* Table Container */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-xl overflow-hidden shadow-xl">
        {cases.length === 0 ? (
          <div className="p-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-800 text-slate-400 border border-slate-700">
              <Sparkles className="h-6 w-6 text-slate-400" />
            </div>
            <h3 className="mt-4 text-base font-bold text-white">No recovery opportunities yet</h3>
            <p className="mt-1 text-sm text-slate-400 max-w-md mx-auto">
              Failed payments will appear here when RecoverAI identifies them as recovery opportunities.
            </p>
          </div>
        ) : (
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
                  <th className="px-6 py-3.5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {cases.map((c) => (
                  <tr
                    key={c.id}
                    className="hover:bg-slate-800/40 transition-colors duration-150"
                  >
                    {/* Customer */}
                    <td className="px-6 py-4">
                      <div className="font-semibold text-white">{c.customerName}</div>
                      {c.customerEmail && (
                        <div className="text-xs text-slate-400 truncate max-w-[180px]">
                          {c.customerEmail}
                        </div>
                      )}
                    </td>

                    {/* Amount */}
                    <td className="px-6 py-4 font-mono font-bold text-white">
                      {formatCurrency(c.paymentAmount, c.currency)}
                    </td>

                    {/* Recovery Score */}
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center font-mono font-extrabold text-xs px-2.5 py-1 rounded-lg border ${getScoreBadgeClass(
                          c.recoveryScore
                        )}`}
                      >
                        {c.recoveryScore}%
                      </span>
                    </td>

                    {/* Priority Level */}
                    <td className="px-6 py-4">
                      <RecoveryLevelBadge level={c.recoveryLevel} />
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      <RecoveryStatusBadge status={c.status} />
                    </td>

                    {/* Recommended Action */}
                    <td className="px-6 py-4 text-xs font-medium text-slate-300">
                      {formatActionText(c.recommendedAction)}
                    </td>

                    {/* Details Link */}
                    <td className="px-6 py-4 text-right">
                      <Link
                        href={`/dashboard/recovery/${c.id}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 px-3 py-1.5 rounded-lg"
                      >
                        <span>Inspect Case</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-800/80 px-6 py-3.5 bg-slate-950/40 text-xs">
            <span className="text-slate-400">
              Page <span className="text-white font-semibold">{page}</span> of{" "}
              <span className="text-white font-semibold">{totalPages}</span>
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onPageChange(page - 1)}
                disabled={page <= 1}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 font-medium text-slate-300 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Previous
              </button>
              <button
                onClick={() => onPageChange(page + 1)}
                disabled={page >= totalPages}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 font-medium text-slate-300 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
