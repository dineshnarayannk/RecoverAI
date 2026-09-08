import React from "react";
import { ScoreBreakdown, ScoreFactor } from "@/types/recovery";
import { BrainCircuit, CheckCircle2, AlertTriangle, ShieldAlert, Sparkles } from "lucide-react";

interface ScoreBreakdownProps {
  breakdown: ScoreBreakdown;
  onRecalculate?: () => void;
  isCalculating?: boolean;
}

function getFactorImpactColor(impact: number) {
  if (impact > 0) {
    return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
  }
  if (impact < 0) {
    return "text-rose-400 bg-rose-500/10 border-rose-500/20";
  }
  return "text-slate-400 bg-slate-800 border-slate-700";
}

function getFactorBarWidth(impact: number) {
  const abs = Math.abs(impact);
  const pct = Math.min(100, Math.max(10, (abs / 25) * 100));
  return `${pct}%`;
}

export function ScoreBreakdownView({
  breakdown,
  onRecalculate,
  isCalculating,
}: ScoreBreakdownProps) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-xl shadow-xl space-y-5">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <BrainCircuit className="h-5 w-5 text-emerald-400" />
            <span>Why This Payment Is Recoverable</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Transparent, rule-based factor weighting and payment history analysis
          </p>
        </div>

        {onRecalculate && (
          <button
            onClick={onRecalculate}
            disabled={isCalculating}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            <span>{isCalculating ? "Calculating..." : "Re-Score"}</span>
          </button>
        )}
      </div>

      {/* Factor List */}
      <div className="space-y-4">
        {breakdown.factors.map((factor, idx) => {
          const isPositive = factor.impact > 0;
          const isNegative = factor.impact < 0;

          return (
            <div
              key={idx}
              className="rounded-xl border border-slate-800/80 bg-slate-950/40 p-4 transition-all hover:border-slate-700/80"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  {isPositive ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                  ) : isNegative ? (
                    <ShieldAlert className="h-4 w-4 text-rose-400 shrink-0" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-slate-500 shrink-0" />
                  )}
                  <span className="text-xs font-bold text-white">
                    {factor.name}
                  </span>
                </div>

                <span
                  className={`inline-flex items-center font-mono text-xs font-extrabold px-2.5 py-0.5 rounded border ${getFactorImpactColor(
                    factor.impact
                  )}`}
                >
                  {isPositive ? `+${factor.impact}` : factor.impact} pts
                </span>
              </div>

              {/* Progress Bar Indicator */}
              <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden flex">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isPositive
                      ? "bg-gradient-to-r from-emerald-500 to-teal-400"
                      : isNegative
                      ? "bg-gradient-to-r from-rose-500 to-red-400"
                      : "bg-slate-600"
                  }`}
                  style={{ width: getFactorBarWidth(factor.impact) }}
                />
              </div>

              {/* Data-Driven Explanation */}
              <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                {factor.explanation}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
