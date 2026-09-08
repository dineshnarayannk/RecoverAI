import React from "react";
import Link from "next/link";
import { CustomerDetailsData } from "@/types/customer";
import { PaymentStatusBadge } from "@/components/payments/payment-status";
import {
  User,
  Mail,
  Phone,
  Calendar,
  CreditCard,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  Sparkles,
  ArrowUpRight,
  ShieldAlert,
} from "lucide-react";

interface CustomerDetailsProps {
  customer: CustomerDetailsData;
}

function formatCurrency(amount: number, currency: string = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

import { formatDate } from "@/lib/utils/date";

export function CustomerDetails({ customer }: CustomerDetailsProps) {
  return (
    <div className="space-y-6">
      {/* Back Button & Header */}
      <div>
        <Link
          href="/dashboard/customers"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Customers</span>
        </Link>

        <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/60 p-6 sm:p-8 backdrop-blur-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 text-emerald-400 shrink-0">
                <User className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold text-white tracking-tight">
                  {customer.name}
                </h1>
                <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-slate-400">
                  {customer.email && (
                    <span className="flex items-center gap-1">
                      <Mail className="h-3.5 w-3.5 text-slate-500" />
                      {customer.email}
                    </span>
                  )}
                  {customer.phone && (
                    <span className="flex items-center gap-1 font-mono">
                      <Phone className="h-3.5 w-3.5 text-slate-500" />
                      {customer.phone}
                    </span>
                  )}
                  <span className="flex items-center gap-1" suppressHydrationWarning>
                    <Calendar className="h-3.5 w-3.5 text-slate-500" />
                    Member since {formatDate(customer.createdAt, { monthYearOnly: true })}
                  </span>
                </div>
              </div>
            </div>

            {/* Active Recovery Status Banner */}
            {customer.hasActiveRecovery && (
              <div className="inline-flex items-center gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs font-medium text-amber-300">
                <Sparkles className="h-4 w-4 text-amber-400 shrink-0" />
                <span>
                  {customer.activeRecoveryCasesCount} Active Recovery Opportunity
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Financial Summary Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        {/* Total Payments */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5 backdrop-blur-xl">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Total Transactions
          </span>
          <div className="mt-2 text-2xl font-extrabold text-white">
            {customer.totalPayments}
          </div>
          <span className="text-xs text-slate-500 mt-1 block">Payment attempts</span>
        </div>

        {/* Successful Amount */}
        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-5 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Total Paid
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-emerald-400 font-mono">
            {formatCurrency(customer.totalPaidAmount)}
          </div>
          <span className="text-xs text-emerald-400/80 mt-1 block">
            {customer.successfulPayments} successful payments
          </span>
        </div>

        {/* Failed Amount */}
        <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-5 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-rose-400">
              Total Failed
            </span>
            <AlertTriangle className="h-4 w-4 text-rose-400" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-rose-400 font-mono">
            {formatCurrency(customer.totalFailedAmount)}
          </div>
          <span className="text-xs text-rose-400/80 mt-1 block">
            {customer.failedPayments} failed payments
          </span>
        </div>

        {/* Success Ratio */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5 backdrop-blur-xl">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Success Rate
          </span>
          <div className="mt-2 text-2xl font-extrabold text-white">
            {customer.totalPayments > 0
              ? `${Math.round((customer.successfulPayments / customer.totalPayments) * 100)}%`
              : "0%"}
          </div>
          <span className="text-xs text-slate-500 mt-1 block">Conversion efficiency</span>
        </div>
      </div>

      {/* Payment History Timeline */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-xl overflow-hidden shadow-xl">
        <div className="border-b border-slate-800/80 px-6 py-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-emerald-400" />
            <span>Payment History Timeline</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Chronological transaction record for {customer.name}
          </p>
        </div>

        {customer.payments.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">
            No payment history recorded for this customer.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-950/60 text-xs uppercase tracking-wider text-slate-400 border-b border-slate-800/80">
                <tr>
                  <th className="px-6 py-3.5 font-semibold">Date</th>
                  <th className="px-6 py-3.5 font-semibold">Amount</th>
                  <th className="px-6 py-3.5 font-semibold">Status</th>
                  <th className="px-6 py-3.5 font-semibold">Payment Method</th>
                  <th className="px-6 py-3.5 font-semibold">Failure Reason</th>
                  <th className="px-6 py-3.5 font-semibold text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {customer.payments.map((p) => {
                  const isFailed = p.status === "FAILED";

                  return (
                    <tr
                      key={p.id}
                      className={
                        isFailed
                          ? "bg-rose-500/[0.02] hover:bg-rose-500/[0.05] transition-colors"
                          : "hover:bg-slate-800/40 transition-colors"
                      }
                    >
                      {/* Date */}
                      <td className="px-6 py-4 text-xs font-mono text-slate-300">
                        {formatDate(p.createdAt)}
                      </td>

                      {/* Amount */}
                      <td className="px-6 py-4 font-mono font-bold text-white">
                        {formatCurrency(p.amount, p.currency)}
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        <PaymentStatusBadge status={p.status} />
                      </td>

                      {/* Payment Method */}
                      <td className="px-6 py-4 text-xs font-mono text-slate-400">
                        {p.paymentMethod || "—"}
                      </td>

                      {/* Failure Reason */}
                      <td className="px-6 py-4 text-xs">
                        {isFailed && p.failureReason ? (
                          <span className="inline-flex items-center gap-1 text-rose-300 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20 font-mono text-[11px]">
                            <ShieldAlert className="h-3 w-3 text-rose-400" />
                            {p.failureReason}
                          </span>
                        ) : (
                          <span className="text-slate-500">—</span>
                        )}
                      </td>

                      {/* Details Link */}
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/dashboard/payments/${p.id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-300 hover:text-white transition-colors bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2.5 py-1 rounded-md"
                        >
                          <span>View</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
