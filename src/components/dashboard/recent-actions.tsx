import React from "react";
import {
  RecentActionItem,
  RecoveryActionStatusEnum,
  RecoveryActionTypeEnum,
} from "@/types/dashboard";
import {
  Activity,
  CheckCircle2,
  Clock,
  Link as LinkIcon,
  Mail,
  MessageSquare,
  PhoneCall,
  XCircle,
} from "lucide-react";

interface RecentActionsProps {
  actions: RecentActionItem[];
}

function formatCurrency(amount: number, currency: string = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

function getActionIcon(type: RecoveryActionTypeEnum) {
  switch (type) {
    case "PAYMENT_LINK":
      return <LinkIcon className="h-4 w-4 text-cyan-400" />;
    case "EMAIL_REMINDER":
      return <Mail className="h-4 w-4 text-emerald-400" />;
    case "SMS_REMINDER":
      return <MessageSquare className="h-4 w-4 text-purple-400" />;
    case "MANUAL_CALL":
      return <PhoneCall className="h-4 w-4 text-amber-400" />;
    default:
      return <Activity className="h-4 w-4 text-slate-400" />;
  }
}

function getActionTitle(type: RecoveryActionTypeEnum) {
  switch (type) {
    case "PAYMENT_LINK":
      return "Payment Link Generated";
    case "EMAIL_REMINDER":
      return "Email Reminder Sent";
    case "SMS_REMINDER":
      return "SMS Notification Sent";
    case "MANUAL_CALL":
      return "Manual Call Assigned";
    default:
      return type;
  }
}

function getStatusBadge(status: RecoveryActionStatusEnum) {
  switch (status) {
    case "PENDING":
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20">
          <Clock className="h-3 w-3" /> Pending
        </span>
      );
    case "EXECUTED":
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-md border border-cyan-500/20">
          <Activity className="h-3 w-3" /> Executed
        </span>
      );
    case "COMPLETED":
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
          <CheckCircle2 className="h-3 w-3" /> Completed
        </span>
      );
    case "FAILED":
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded-md border border-rose-500/20">
          <XCircle className="h-3 w-3" /> Failed
        </span>
      );
    default:
      return null;
  }
}

import { formatDate } from "@/lib/utils/date";

export function RecentActions({ actions }: RecentActionsProps) {
  if (!actions || actions.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-8 text-center backdrop-blur-xl">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-slate-400 border border-slate-700">
          <Activity className="h-5 w-5 text-slate-400" />
        </div>
        <h4 className="mt-3 text-sm font-bold text-white">No recovery actions executed yet</h4>
        <p className="mt-1 text-xs text-slate-400">
          Automated outreach and payment link generations will log here in real time.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-xl shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <span>Recent Recovery Actions</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Audit log of autonomous outreach and payment link dispatches
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {actions.map((action) => (
          <div
            key={action.id}
            className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-950/40 p-3.5 hover:border-slate-700/80 transition-all duration-200"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 border border-slate-800">
                {getActionIcon(action.actionType)}
              </div>
              <div>
                <div className="text-xs font-bold text-white">
                  {getActionTitle(action.actionType)}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  <span className="text-slate-200 font-medium">{action.customerName}</span>
                  {" • "}
                  <span className="font-mono">{formatCurrency(action.paymentAmount, action.currency)}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                {getStatusBadge(action.status)}
                <div className="text-[10px] text-slate-500 font-mono mt-1">
                  {formatDate(action.createdAt)}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
