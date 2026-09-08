"use client";

import React from "react";
import Link from "next/link";
import { PaymentItem } from "@/types/payment";
import { PaymentStatusBadge } from "./payment-status";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  ArrowUpRight,
  ShieldAlert,
  Sparkles,
} from "lucide-react";

interface PaymentTableProps {
  payments: PaymentItem[];
  activeStatus: string;
  onStatusChange: (status: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  totalCount: number;
  page: number;
  totalPages: number;
  onPageChange: (p: number) => void;
}

const statusTabs = [
  { id: "ALL", label: "All Payments" },
  { id: "FAILED", label: "Failed" },
  { id: "SUCCESS", label: "Successful" },
  { id: "PENDING", label: "Pending" },
  { id: "REFUNDED", label: "Refunded" },
];

function formatCurrency(amount: number, currency: string = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

import { formatDate } from "@/lib/utils/date";

export function PaymentTable({
  payments,
  activeStatus,
  onStatusChange,
  searchQuery,
  onSearchChange,
  totalCount,
  page,
  totalPages,
  onPageChange,
}: PaymentTableProps) {
  return (
    <div className="space-y-4">
      {/* Top Filter Bar & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/80 p-1.5 backdrop-blur-xl">
          {statusTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onStatusChange(tab.id)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all whitespace-nowrap ${
                activeStatus === tab.id
                  ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Bar */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by customer or external ID..."
            className="w-full rounded-xl border border-slate-800 bg-slate-900/80 py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Table Container */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-xl overflow-hidden shadow-xl">
        {payments.length === 0 ? (
          <div className="p-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-800 text-slate-400 border border-slate-700">
              <CreditCard className="h-6 w-6 text-slate-400" />
            </div>
            <h3 className="mt-4 text-base font-bold text-white">
              {searchQuery || activeStatus !== "ALL"
                ? "No payments found matching criteria"
                : "No payments found"}
            </h3>
            <p className="mt-1 text-sm text-slate-400 max-w-sm mx-auto">
              {searchQuery || activeStatus !== "ALL"
                ? "Try adjusting your search terms or status filters."
                : "Payment transactions recorded for your account will appear here."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-950/60 text-xs uppercase tracking-wider text-slate-400 border-b border-slate-800/80">
                <tr>
                  <th className="px-6 py-3.5 font-semibold">Customer</th>
                  <th className="px-6 py-3.5 font-semibold">Amount</th>
                  <th className="px-6 py-3.5 font-semibold">Status</th>
                  <th className="px-6 py-3.5 font-semibold">Method</th>
                  <th className="px-6 py-3.5 font-semibold">Failure Reason / ID</th>
                  <th className="px-6 py-3.5 font-semibold">Date</th>
                  <th className="px-6 py-3.5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {payments.map((p) => {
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
                      {/* Customer */}
                      <td className="px-6 py-4">
                        <Link
                          href={`/dashboard/customers/${p.customerId}`}
                          className="font-semibold text-white hover:text-emerald-400 transition-colors"
                        >
                          {p.customerName}
                        </Link>
                        {p.customerEmail && (
                          <div className="text-xs text-slate-400 truncate max-w-[180px]">
                            {p.customerEmail}
                          </div>
                        )}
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
                      <td className="px-6 py-4 text-xs font-mono text-slate-300">
                        {p.paymentMethod || "—"}
                      </td>

                      {/* Failure Reason / External ID */}
                      <td className="px-6 py-4 text-xs">
                        {isFailed && p.failureReason ? (
                          <span className="inline-flex items-center gap-1 text-rose-300 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20 font-mono text-[11px]">
                            <ShieldAlert className="h-3 w-3 text-rose-400" />
                            {p.failureReason}
                          </span>
                        ) : p.externalPaymentId ? (
                          <span className="text-slate-400 font-mono text-[11px] truncate max-w-[150px] block">
                            {p.externalPaymentId}
                          </span>
                        ) : (
                          <span className="text-slate-500">—</span>
                        )}
                      </td>

                      {/* Date */}
                      <td className="px-6 py-4 text-xs font-mono text-slate-400">
                        {formatDate(p.createdAt)}
                      </td>

                      {/* Action */}
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/dashboard/payments/${p.id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 px-3 py-1.5 rounded-lg"
                        >
                          <span>View</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-800/80 px-6 py-3.5 bg-slate-950/40 text-xs">
            <span className="text-slate-400">
              Page <span className="text-white font-semibold">{page}</span> of{" "}
              <span className="text-white font-semibold">{totalPages}</span>
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onPageChange(page - 1)}
                disabled={page <= 1}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 font-medium text-slate-300 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Previous
              </button>
              <button
                onClick={() => onPageChange(page + 1)}
                disabled={page >= totalPages}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 font-medium text-slate-300 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
