import React from "react";
import { TrendingUp, ShieldCheck, DollarSign } from "lucide-react";

interface RevenueChartProps {
  totalRevenueLost: number;
  recoveredAmount: number;
  recoveryRate: number;
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function RevenueChart({
  totalRevenueLost,
  recoveredAmount,
  recoveryRate,
}: RevenueChartProps) {
  const pendingAmount = Math.max(0, totalRevenueLost - recoveredAmount);
  const recoveredPercent = Math.min(100, Math.max(0, recoveryRate));

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-xl shadow-xl flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Recovery Pipeline Efficiency
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <TrendingUp className="h-4 w-4" />
          </div>
        </div>

        <h3 className="mt-2 text-2xl font-extrabold tracking-tight text-white flex items-baseline gap-2">
          <span>{recoveryRate}%</span>
          <span className="text-xs font-medium text-emerald-400">Overall Recovery Rate</span>
        </h3>

        {/* Visual Progress Bar */}
        <div className="mt-6">
          <div className="flex justify-between text-xs font-medium text-slate-400 mb-2">
            <span>Recovered ({formatCurrency(recoveredAmount)})</span>
            <span>At Risk ({formatCurrency(pendingAmount)})</span>
          </div>

          <div className="h-3.5 w-full rounded-full bg-slate-800 p-0.5 overflow-hidden flex">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-700 shadow-sm shadow-emerald-500/30"
              style={{ width: `${recoveredPercent}%` }}
            />
            <div
              className="h-full rounded-full bg-slate-700/60 transition-all duration-700"
              style={{ width: `${100 - recoveredPercent}%` }}
            />
          </div>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-slate-800/80 grid grid-cols-2 gap-4 text-xs">
        <div className="rounded-xl bg-slate-950/40 p-3 border border-slate-800">
          <span className="text-slate-400 block text-[11px]">Total Revenue Lost</span>
          <span className="text-white font-mono font-bold text-sm block mt-0.5">
            {formatCurrency(totalRevenueLost)}
          </span>
        </div>
        <div className="rounded-xl bg-emerald-500/5 p-3 border border-emerald-500/20">
          <span className="text-emerald-300 block text-[11px]">Successfully Recovered</span>
          <span className="text-emerald-400 font-mono font-bold text-sm block mt-0.5">
            {formatCurrency(recoveredAmount)}
          </span>
        </div>
      </div>
    </div>
  );
}
