import React from "react";
import { RecoveryLevel, RecommendedAction } from "@prisma/client";
import { RecoveryLevelBadge } from "./recovery-level";
import { Sparkles, TrendingUp, AlertTriangle, ShieldCheck } from "lucide-react";

interface RecoveryScoreCardProps {
  score: number;
  level: RecoveryLevel;
  recommendedAction: RecommendedAction;
}

function getScoreGlow(score: number) {
  if (score >= 70) return "from-emerald-500/20 to-teal-500/10 border-emerald-500/30 text-emerald-400";
  if (score >= 40) return "from-amber-500/20 to-yellow-500/10 border-amber-500/30 text-amber-400";
  return "from-rose-500/20 to-red-500/10 border-rose-500/30 text-rose-400";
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
      return "Autonomous Payment Retry";
    default:
      return action;
  }
}

export function RecoveryScoreCard({
  score,
  level,
  recommendedAction,
}: RecoveryScoreCardProps) {
  const glow = getScoreGlow(score);

  return (
    <div className={`relative overflow-hidden rounded-2xl border bg-gradient-to-br p-6 backdrop-blur-xl shadow-xl ${glow}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Recovery Probability Score
        </span>
        <RecoveryLevelBadge level={level} />
      </div>

      <div className="mt-4 flex items-baseline gap-3">
        <span className="text-4xl font-extrabold font-mono tracking-tight text-white">
          {score}
        </span>
        <span className="text-sm font-semibold text-slate-400">/ 100</span>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
        <span className="text-slate-400">Preliminary Recommendation:</span>
        <span className="font-bold text-white bg-slate-950/60 px-2.5 py-1 rounded-md border border-slate-800">
          {formatAction(recommendedAction)}
        </span>
      </div>
    </div>
  );
}
