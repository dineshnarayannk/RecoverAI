import React from "react";
import { RecoveryLevel } from "@prisma/client";

interface RecoveryLevelBadgeProps {
  level: RecoveryLevel;
  className?: string;
}

export function RecoveryLevelBadge({ level, className }: RecoveryLevelBadgeProps) {
  switch (level) {
    case "HIGH":
      return (
        <span
          className={`inline-flex items-center text-[11px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border-emerald-500/30 ${className}`}
        >
          High
        </span>
      );
    case "MEDIUM":
      return (
        <span
          className={`inline-flex items-center text-[11px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider bg-amber-500/15 text-amber-300 border-amber-500/30 ${className}`}
        >
          Medium
        </span>
      );
    case "LOW":
      return (
        <span
          className={`inline-flex items-center text-[11px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider bg-slate-800 text-slate-300 border-slate-700 ${className}`}
        >
          Low
        </span>
      );
    default:
      return null;
  }
}
