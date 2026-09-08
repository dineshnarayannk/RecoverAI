"use client";

import React, { useState, useEffect } from "react";
import {
  FullAnalyticsData,
  DateRangeOption,
} from "@/services/analytics.service";
import {
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Layers,
  BarChart3,
  Bot,
  Calendar,
  RefreshCw,
  Zap,
  ArrowRight,
  ShieldCheck,
  Percent,
} from "lucide-react";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

interface AnalyticsViewProps {
  initialAnalytics?: FullAnalyticsData | null;
}

export function AnalyticsView({ initialAnalytics }: AnalyticsViewProps) {
  const [analytics, setAnalytics] = useState<FullAnalyticsData | null>(
    initialAnalytics || null
  );
  const [dateRange, setDateRange] = useState<DateRangeOption>(
    initialAnalytics?.dateRange || "all"
  );
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    fetchAnalytics(dateRange);
  }, [dateRange]);

  const fetchAnalytics = async (range: DateRangeOption) => {
    try {
      setIsLoading(true);
      setErrorMsg(null);
      const res = await fetch(`/api/analytics/recovery?range=${range}`);
      const data = await res.json();

      if (res.ok && data.success && data.analytics) {
        setAnalytics(data.analytics);
      } else {
        setErrorMsg(data.error || "Unable to load recovery analytics.");
      }
    } catch (err) {
      console.error("Error loading recovery analytics:", err);
      setErrorMsg("Network error occurred while fetching analytics.");
    } finally {
      setIsLoading(false);
    }
  };

  const overview = analytics?.overview || {
    totalRevenueLost: 0,
    totalRevenueRecovered: 0,
    recoveryRate: 0,
    activeCases: 0,
    recoveredCases: 0,
    failedPayments: 0,
    successfulRecoveredPayments: 0,
  };

  const funnel = analytics?.funnel || {
    failedPayments: 0,
    totalCases: 0,
    actionsExecuted: 0,
    paymentLinksCreated: 0,
    outreachSent: 0,
    recoveredCases: 0,
    recoveredRevenue: 0,
  };

  const failureReasons = analytics?.failureReasons || [];
  const actionPerformance = analytics?.actionPerformance || [];
  const aiPerformance = analytics?.aiPerformance || {
    aiAnalyzedCases: 0,
    avgConfidence: 85,
    highConfidenceCases: 0,
    humanReviewCases: 0,
    aiAssistedRecoveredCases: 0,
  };
  const recoveryTrend = analytics?.recoveryTrend || [];

  return (
    <div className="space-y-8">
      {/* Header & Date Range Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h2 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <BarChart3 className="h-6 w-6 text-emerald-400" />
            <span>Revenue Recovery Intelligence</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Database-backed impact metrics, conversion funnel, failure reasons & AI performance
          </p>
        </div>

        {/* Date Filter Selector */}
        <div className="flex items-center gap-1.5 bg-slate-950 p-1.5 rounded-xl border border-slate-800 shrink-0">
          <Calendar className="h-3.5 w-3.5 text-slate-400 ml-2" />
          <button
            onClick={() => setDateRange("7d")}
            disabled={isLoading}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              dateRange === "7d"
                ? "bg-emerald-500 text-slate-950 shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            7 Days
          </button>
          <button
            onClick={() => setDateRange("30d")}
            disabled={isLoading}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              dateRange === "30d"
                ? "bg-emerald-500 text-slate-950 shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            30 Days
          </button>
          <button
            onClick={() => setDateRange("90d")}
            disabled={isLoading}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              dateRange === "90d"
                ? "bg-emerald-500 text-slate-950 shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            90 Days
          </button>
          <button
            onClick={() => setDateRange("all")}
            disabled={isLoading}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              dateRange === "all"
                ? "bg-emerald-500 text-slate-950 shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            All Time
          </button>
        </div>
      </div>

      {/* Error Alert */}
      {errorMsg && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-rose-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        </div>
      )}

      {/* Loading Overlay State */}
      {isLoading && (
        <div className="flex items-center justify-center py-4 text-xs text-emerald-400 gap-2 font-medium">
          <RefreshCw className="h-4 w-4 animate-spin" />
          <span>Calculating real-time database analytics...</span>
        </div>
      )}

      {/* 5 KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-2xl border border-rose-500/20 bg-slate-900/60 p-5 backdrop-blur-xl space-y-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-rose-400 block">
            Revenue At Risk
          </span>
          <span className="text-xl font-extrabold text-white font-mono block">
            {formatCurrency(overview.totalRevenueLost)}
          </span>
          <span className="text-[11px] text-slate-400 block">
            {overview.failedPayments} failed payments
          </span>
        </div>

        <div className="rounded-2xl border border-emerald-500/30 bg-slate-900/60 p-5 backdrop-blur-xl space-y-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400 block">
            Revenue Recovered
          </span>
          <span className="text-xl font-extrabold text-emerald-300 font-mono block">
            {formatCurrency(overview.totalRevenueRecovered)}
          </span>
          <span className="text-[11px] text-slate-400 block">
            {overview.successfulRecoveredPayments} successful recoveries
          </span>
        </div>

        <div className="rounded-2xl border border-cyan-500/30 bg-slate-900/60 p-5 backdrop-blur-xl space-y-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-cyan-400 block">
            Recovery Rate
          </span>
          <span className="text-xl font-extrabold text-cyan-300 font-mono block">
            {overview.recoveryRate}%
          </span>
          <span className="text-[11px] text-slate-400 block">
            Pipeline efficiency
          </span>
        </div>

        <div className="rounded-2xl border border-amber-500/30 bg-slate-900/60 p-5 backdrop-blur-xl space-y-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-400 block">
            Active Cases
          </span>
          <span className="text-xl font-extrabold text-white font-mono block">
            {overview.activeCases}
          </span>
          <span className="text-[11px] text-slate-400 block">
            Cases pending resolution
          </span>
        </div>

        <div className="rounded-2xl border border-indigo-500/30 bg-slate-900/60 p-5 backdrop-blur-xl space-y-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-400 block">
            Recovered Cases
          </span>
          <span className="text-xl font-extrabold text-indigo-300 font-mono block">
            {overview.recoveredCases}
          </span>
          <span className="text-[11px] text-slate-400 block">
            Fully closed & recovered
          </span>
        </div>
      </div>

      {/* Recovery Funnel Visualization */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-xl space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-emerald-400" />
            <h3 className="text-base font-bold text-white">Recovery Pipeline Conversion Funnel</h3>
          </div>
          <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full">
            Recovered: {formatCurrency(funnel.recoveredRevenue)}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 pt-2">
          <div className="rounded-xl bg-slate-950 p-4 border border-rose-500/20 space-y-2">
            <span className="text-[11px] font-bold text-rose-400 uppercase block">
              1. Failed Payments
            </span>
            <span className="text-2xl font-extrabold text-white font-mono block">
              {funnel.failedPayments}
            </span>
            <span className="text-[11px] text-slate-400">Total detected failures</span>
          </div>

          <div className="rounded-xl bg-slate-950 p-4 border border-slate-800 space-y-2">
            <span className="text-[11px] font-bold text-slate-300 uppercase block">
              2. Cases Created
            </span>
            <span className="text-2xl font-extrabold text-white font-mono block">
              {funnel.totalCases}
            </span>
            <span className="text-[11px] text-slate-400">Cases in pipeline</span>
          </div>

          <div className="rounded-xl bg-slate-950 p-4 border border-indigo-500/20 space-y-2">
            <span className="text-[11px] font-bold text-indigo-400 uppercase block">
              3. Actions Executed
            </span>
            <span className="text-2xl font-extrabold text-white font-mono block">
              {funnel.actionsExecuted}
            </span>
            <span className="text-[11px] text-slate-400">Links & outreach sent</span>
          </div>

          <div className="rounded-xl bg-slate-950 p-4 border border-cyan-500/20 space-y-2">
            <span className="text-[11px] font-bold text-cyan-400 uppercase block">
              4. Payment Links
            </span>
            <span className="text-2xl font-extrabold text-cyan-300 font-mono block">
              {funnel.paymentLinksCreated}
            </span>
            <span className="text-[11px] text-slate-400">Razorpay test links</span>
          </div>

          <div className="rounded-xl bg-slate-950 p-4 border border-emerald-500/30 bg-emerald-500/5 space-y-2">
            <span className="text-[11px] font-bold text-emerald-400 uppercase block">
              5. Recovered
            </span>
            <span className="text-2xl font-extrabold text-emerald-300 font-mono block">
              {funnel.recoveredCases}
            </span>
            <span className="text-[11px] text-emerald-400 font-semibold">
              {formatCurrency(funnel.recoveredRevenue)}
            </span>
          </div>
        </div>
      </div>

      {/* 2 Column Section: Failure Reasons & Recovery Action Performance */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Failure Reasons Breakdown */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-rose-400" />
              <span>Revenue Lost by Failure Reason</span>
            </h3>
            <span className="text-xs text-slate-400">Ranked by impact</span>
          </div>

          {failureReasons.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              No failed payments recorded for the selected date range.
            </div>
          ) : (
            <div className="space-y-3">
              {failureReasons.map((item, idx) => {
                const percentOfTotal =
                  overview.totalRevenueLost > 0
                    ? Math.round((item.lostRevenue / overview.totalRevenueLost) * 100)
                    : 0;

                return (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-200">{item.reason}</span>
                      <span className="font-mono font-bold text-rose-300">
                        {formatCurrency(item.lostRevenue)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>{item.casesCount} cases</span>
                      <span>{percentOfTotal}% of lost revenue</span>
                    </div>

                    <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-rose-500 rounded-full transition-all duration-500"
                        style={{ width: `${Math.max(5, percentOfTotal)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Action & Channel Performance */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Zap className="h-4 w-4 text-indigo-400" />
              <span>Recovery Channel Performance</span>
            </h3>
            <span className="text-xs text-slate-400">Action completion</span>
          </div>

          <div className="space-y-3">
            {actionPerformance.map((act, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white font-mono">
                    {act.actionType}
                  </span>
                  <span className="font-semibold text-emerald-400">
                    {act.successRate}% Completion Rate
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>
                    Executed: {act.totalCount} &bull; Completed: {act.completedCount}
                  </span>
                  <span className="font-mono text-slate-300">
                    Value: {formatCurrency(act.recoveredRevenue)}
                  </span>
                </div>

                <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(0, act.successRate)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Intelligence Performance Section */}
      <div className="rounded-2xl border border-indigo-500/30 bg-slate-900/60 p-6 backdrop-blur-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-indigo-400" />
            <h3 className="text-base font-bold text-white">AI Recovery Intelligence Impact</h3>
          </div>
          <span className="text-xs font-mono text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-0.5 rounded-full">
            Gemini 2.5 Flash
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="rounded-xl bg-slate-950 p-4 border border-slate-800 space-y-1">
            <span className="text-slate-400 text-[11px] block">AI-Analyzed Cases</span>
            <span className="text-xl font-bold text-white font-mono block">
              {aiPerformance.aiAnalyzedCases}
            </span>
          </div>

          <div className="rounded-xl bg-slate-950 p-4 border border-slate-800 space-y-1">
            <span className="text-slate-400 text-[11px] block">Avg AI Confidence</span>
            <span className="text-xl font-bold text-emerald-400 font-mono block">
              {aiPerformance.avgConfidence}%
            </span>
          </div>

          <div className="rounded-xl bg-slate-950 p-4 border border-slate-800 space-y-1">
            <span className="text-slate-400 text-[11px] block">High Confidence Cases</span>
            <span className="text-xl font-bold text-indigo-300 font-mono block">
              {aiPerformance.highConfidenceCases}
            </span>
          </div>

          <div className="rounded-xl bg-slate-950 p-4 border border-slate-800 space-y-1">
            <span className="text-slate-400 text-[11px] block">AI-Assisted Recoveries</span>
            <span className="text-xl font-bold text-emerald-300 font-mono block">
              {aiPerformance.aiAssistedRecoveredCases}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
