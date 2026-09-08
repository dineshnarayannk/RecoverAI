import React from "react";
import Link from "next/link";
import { PaymentDetailsData } from "@/types/payment";
import { PaymentStatusBadge } from "./payment-status";
import {
  ArrowLeft,
  CreditCard,
  User,
  Calendar,
  ShieldAlert,
  Sparkles,
  ExternalLink,
  CheckCircle2,
  Clock,
} from "lucide-react";

interface PaymentDetailsProps {
  payment: PaymentDetailsData;
}

function formatCurrency(amount: number, currency: string = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

import { formatDate } from "@/lib/utils/date";

function formatPaymentMethod(method: string | null) {
  if (!method) return "Standard Payment Gateway";
  const m = method.toLowerCase();
  if (m === "card_visa") return "Visa Credit / Debit Card";
  if (m === "card_mastercard") return "Mastercard Credit / Debit Card";
  if (m === "card_amex") return "American Express Card";
  if (m === "upi") return "UPI / Instant Pay";
  if (m === "netbanking") return "Net Banking";
  return method.replace(/_/g, " ").toUpperCase();
}

function formatFailureReason(reason: string | null) {
  if (!reason) return "Transaction declined by issuing bank.";
  const r = reason.toLowerCase();
  if (r.includes("insufficient_funds")) {
    return "Temporary Insufficient Funds (Decline Code 51) — The transaction failed due to short-term insufficient balance or daily spending limit.";
  }
  if (r.includes("card_expired")) {
    return "Card Expired (Decline Code 54) — The payment card on file has passed its expiration date and needs to be updated.";
  }
  if (r.includes("do_not_honor")) {
    return "Bank Decline: Do Not Honor (Decline Code 05) — The issuing bank blocked the transaction due to security or fraud risk flags.";
  }
  if (r.includes("recurring_charge")) {
    return "Recurring Charges Disabled — Automated recurring billing is disabled on the cardholder's account.";
  }
  return reason.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
}

function formatRecommendedAction(action: string) {
  switch (action) {
    case "CREATE_PAYMENT_LINK":
      return "Generate & Send Payment Link";
    case "SEND_REMINDER":
      return "Send Automated Reminder";
    case "HUMAN_REVIEW":
      return "Escalate for Manual Review";
    case "RETRY_PAYMENT":
      return "Schedule Payment Retry";
    default:
      return action.replace(/_/g, " ");
  }
}

export function PaymentDetails({ payment }: PaymentDetailsProps) {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Back Link */}
      <div>
        <Link
          href="/dashboard/payments"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Payments</span>
        </Link>

        {/* Hero Card */}
        <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/60 p-6 sm:p-8 backdrop-blur-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <PaymentStatusBadge status={payment.status} />
                <span className="text-xs text-slate-400 font-mono">
                  ID: {payment.id}
                </span>
              </div>
              <div className="text-3xl font-extrabold text-white font-mono tracking-tight">
                {formatCurrency(payment.amount, payment.currency)}
              </div>
              <div className="mt-2 text-xs text-slate-400">
                Customer:{" "}
                <Link
                  href={`/dashboard/customers/${payment.customerId}`}
                  className="text-emerald-400 font-semibold hover:underline inline-flex items-center gap-1"
                >
                  {payment.customerName}
                  <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
            </div>

            <div className="text-right text-xs text-slate-400 font-mono">
              <div>Created: {formatDate(payment.createdAt)}</div>
              <div className="mt-1 text-slate-500">Updated: {formatDate(payment.updatedAt)}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Transaction Details Grid */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-xl shadow-xl space-y-6">
        <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
          <CreditCard className="h-4 w-4 text-emerald-400" />
          <span>Transaction Metadata</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
          {/* Customer */}
          <div>
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider block">
              Customer Reference
            </span>
            <div className="mt-1 font-semibold text-white">
              {payment.customerName}
            </div>
            {payment.customerEmail && (
              <div className="text-xs text-slate-400 mt-0.5">{payment.customerEmail}</div>
            )}
            {payment.customerPhone && (
              <div className="text-xs text-slate-400 font-mono mt-0.5">{payment.customerPhone}</div>
            )}
          </div>

          {/* Payment Method */}
          <div>
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider block">
              Payment Method
            </span>
            <div className="mt-1 font-sans font-semibold text-slate-200 flex items-center gap-2">
              <span className="inline-flex items-center rounded-md bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-300 border border-slate-700">
                {formatPaymentMethod(payment.paymentMethod)}
              </span>
              <span className="font-mono text-xs text-slate-500">({payment.paymentMethod || "default"})</span>
            </div>
          </div>

          {/* External Payment ID */}
          <div>
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider block">
              External Gateway ID
            </span>
            <div className="mt-1 font-mono text-xs text-slate-300 bg-slate-950/60 px-3 py-1.5 rounded-lg border border-slate-800 inline-block">
              {payment.externalPaymentId || "—"}
            </div>
          </div>

          {/* Status */}
          <div>
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider block">
              Payment Status
            </span>
            <div className="mt-1">
              <PaymentStatusBadge status={payment.status} />
            </div>
          </div>

          {/* Failure Reason */}
          {payment.status === "FAILED" && (
            <div className="sm:col-span-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-rose-300">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-rose-400 shrink-0" />
                  <span>Gateway Failure Description</span>
                </div>
                <span className="font-mono text-[11px] text-rose-400 bg-rose-500/20 px-2 py-0.5 rounded border border-rose-500/30">
                  Code: {payment.failureReason || "DECLINED"}
                </span>
              </div>
              <div className="font-sans text-xs text-rose-200 bg-slate-950/60 p-3 rounded-lg border border-rose-500/20 leading-relaxed">
                {formatFailureReason(payment.failureReason)}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recovery Case Summary Section */}
      {payment.recoveryCase ? (
        <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-500/10 via-slate-900 to-slate-950 p-6 backdrop-blur-xl shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-400" />
              <span>Active Recovery Status</span>
            </h3>
            <span className="rounded-full bg-amber-500/20 border border-amber-500/30 px-3 py-0.5 text-xs font-bold text-amber-300">
              Case Attached
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs pt-2">
            <div className="rounded-xl bg-slate-950/60 p-3 border border-slate-800">
              <span className="text-slate-400 block text-[11px]">Recovery Score</span>
              <span className="text-amber-400 font-mono font-extrabold text-base block mt-0.5">
                {payment.recoveryCase.recoveryScore}%
              </span>
            </div>

            <div className="rounded-xl bg-slate-950/60 p-3 border border-slate-800">
              <span className="text-slate-400 block text-[11px]">Priority Level</span>
              <span className="text-white font-semibold text-xs uppercase block mt-1">
                {payment.recoveryCase.recoveryLevel} Priority
              </span>
            </div>

            <div className="rounded-xl bg-slate-950/60 p-3 border border-slate-800">
              <span className="text-slate-400 block text-[11px]">Case Status</span>
              <span className="text-cyan-300 font-semibold text-xs block mt-1">
                {payment.recoveryCase.status}
              </span>
            </div>

            <div className="rounded-xl bg-slate-950/60 p-3 border border-slate-800">
              <span className="text-slate-400 block text-[11px]">Recommended Action</span>
              <span className="text-slate-200 font-medium text-xs block mt-1 truncate">
                {formatRecommendedAction(payment.recoveryCase.recommendedAction)}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-xl text-xs text-slate-400">
          No recovery case assigned to this transaction.
        </div>
      )}
    </div>
  );
}
