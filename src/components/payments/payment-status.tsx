import React from "react";
import { PaymentStatusType } from "@/types/payment";
import { CheckCircle2, AlertCircle, Clock, RefreshCw } from "lucide-react";

interface PaymentStatusBadgeProps {
  status: PaymentStatusType;
  className?: string;
}

export function PaymentStatusBadge({ status, className }: PaymentStatusBadgeProps) {
  switch (status) {
    case "SUCCESS":
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-400 ${className}`}
        >
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
          Success
        </span>
      );
    case "FAILED":
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 text-xs font-semibold text-rose-400 ${className}`}
        >
          <AlertCircle className="h-3.5 w-3.5 text-rose-400" />
          Failed
        </span>
      );
    case "PENDING":
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-400 ${className}`}
        >
          <Clock className="h-3.5 w-3.5 text-amber-400" />
          Pending
        </span>
      );
    case "REFUNDED":
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-xs font-semibold text-indigo-400 ${className}`}
        >
          <RefreshCw className="h-3.5 w-3.5 text-indigo-400" />
          Refunded
        </span>
      );
    default:
      return (
        <span className={`inline-flex items-center rounded-full border border-slate-700 bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-slate-300 ${className}`}>
          {status}
        </span>
      );
  }
}
