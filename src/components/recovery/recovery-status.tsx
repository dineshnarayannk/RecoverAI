import React from "react";
import { RecoveryCaseStatus } from "@prisma/client";
import { Clock, Sparkles, CheckCircle2, ShieldAlert, AlertCircle } from "lucide-react";

interface RecoveryStatusBadgeProps {
  status: RecoveryCaseStatus;
  className?: string;
}

export function RecoveryStatusBadge({ status, className }: RecoveryStatusBadgeProps) {
  switch (status) {
    case "OPEN":
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-xs font-semibold text-cyan-300 ${className}`}
        >
          <Clock className="h-3.5 w-3.5 text-cyan-400" />
          Open
        </span>
      );
    case "IN_PROGRESS":
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-xs font-semibold text-indigo-300 ${className}`}
        >
          <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
          In Progress
        </span>
      );
    case "RECOVERED":
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-300 ${className}`}
        >
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
          Recovered
        </span>
      );
    case "ESCALATED":
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-300 ${className}`}
        >
          <AlertCircle className="h-3.5 w-3.5 text-amber-400" />
          Escalated
        </span>
      );
    case "FAILED":
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 text-xs font-semibold text-rose-300 ${className}`}
        >
          <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
          Failed
        </span>
      );
    default:
      return null;
  }
}
