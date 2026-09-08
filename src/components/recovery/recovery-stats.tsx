import React from "react";
import { RecoveryStatistics } from "@/types/recovery";
import { Sparkles, Clock, AlertTriangle, CheckCircle2, DollarSign } from "lucide-react";

interface RecoveryStatsProps {
  stats: RecoveryStatistics;
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function RecoveryStats({ stats }: RecoveryStatsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {/* 1. Total Recovery Cases */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Total Cases
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Sparkles className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3 text-2xl font-extrabold text-white">
          {stats.totalCases}
        </div>
        <span className="text-xs text-slate-500 mt-0.5 block">Intervention cases</span>
      </div>

      {/* 2. Open Cases */}
      <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/5 p-5 backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
            Open Cases
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Clock className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3 text-2xl font-extrabold text-cyan-300">
          {stats.openCases}
        </div>
        <span className="text-xs text-cyan-400/70 mt-0.5 block">Requires active workflow</span>
      </div>

      {/* 3. High Priority */}
      <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-5 backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
            High Priority
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <AlertTriangle className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3 text-2xl font-extrabold text-emerald-400">
          {stats.highPriorityCases}
        </div>
        <span className="text-xs text-emerald-400/70 mt-0.5 block">Score &ge; 80% opportunity</span>
      </div>

      {/* 4. Recovered Cases */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Recovered
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3 text-2xl font-extrabold text-white">
          {stats.recoveredCases}
        </div>
        <span className="text-xs text-slate-500 mt-0.5 block">Resolved payments</span>
      </div>

      {/* 5. Potential Revenue */}
      <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-5 backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
            Potential Revenue
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <DollarSign className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3 text-xl font-extrabold text-amber-300 font-mono truncate">
          {formatCurrency(stats.potentialRevenue)}
        </div>
        <span className="text-xs text-amber-400/70 mt-0.5 block">At-risk value</span>
      </div>
    </div>
  );
}
