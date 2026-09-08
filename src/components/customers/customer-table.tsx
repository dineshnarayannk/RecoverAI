"use client";

import React from "react";
import Link from "next/link";
import { CustomerSummary } from "@/types/customer";
import { Search, ChevronLeft, ChevronRight, UserCheck, ArrowUpRight, Users } from "lucide-react";

interface CustomerTableProps {
  customers: CustomerSummary[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  totalCount: number;
  page: number;
  totalPages: number;
  onPageChange: (p: number) => void;
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

import { formatDate } from "@/lib/utils/date";

export function CustomerTable({
  customers,
  searchQuery,
  onSearchChange,
  totalCount,
  page,
  totalPages,
  onPageChange,
}: CustomerTableProps) {
  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search customers by name, email, or phone..."
            className="w-full rounded-xl border border-slate-800 bg-slate-900/80 py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>

        <div className="text-xs text-slate-400 self-end sm:self-auto font-medium">
          Showing <span className="text-slate-200 font-bold">{customers.length}</span> of{" "}
          <span className="text-slate-200 font-bold">{totalCount}</span> customers
        </div>
      </div>

      {/* Table Container */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-xl overflow-hidden shadow-xl">
        {customers.length === 0 ? (
          <div className="p-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-800 text-slate-400 border border-slate-700">
              <Users className="h-6 w-6 text-slate-400" />
            </div>
            <h3 className="mt-4 text-base font-bold text-white">
              {searchQuery ? "No results matching your search" : "No customers found"}
            </h3>
            <p className="mt-1 text-sm text-slate-400 max-w-sm mx-auto">
              {searchQuery
                ? `No customer accounts match "${searchQuery}". Try adjusting your keywords.`
                : "Customer profiles associated with your account will appear here."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-950/60 text-xs uppercase tracking-wider text-slate-400 border-b border-slate-800/80">
                <tr>
                  <th className="px-6 py-3.5 font-semibold">Customer</th>
                  <th className="px-6 py-3.5 font-semibold">Phone</th>
                  <th className="px-6 py-3.5 font-semibold">Payments</th>
                  <th className="px-6 py-3.5 font-semibold">Successful</th>
                  <th className="px-6 py-3.5 font-semibold">Failed</th>
                  <th className="px-6 py-3.5 font-semibold">Total Value</th>
                  <th className="px-6 py-3.5 font-semibold">Created</th>
                  <th className="px-6 py-3.5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {customers.map((c) => (
                  <tr
                    key={c.id}
                    className="hover:bg-slate-800/40 transition-colors duration-150"
                  >
                    {/* Customer */}
                    <td className="px-6 py-4">
                      <div className="font-semibold text-white">{c.name}</div>
                      {c.email && (
                        <div className="text-xs text-slate-400 truncate max-w-[180px]">
                          {c.email}
                        </div>
                      )}
                    </td>

                    {/* Phone */}
                    <td className="px-6 py-4 font-mono text-xs text-slate-300">
                      {c.phone || "—"}
                    </td>

                    {/* Total Payments */}
                    <td className="px-6 py-4 font-mono font-medium text-slate-200">
                      {c.totalPayments}
                    </td>

                    {/* Successful Payments */}
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center font-mono text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                        {c.successfulPayments}
                      </span>
                    </td>

                    {/* Failed Payments */}
                    <td className="px-6 py-4">
                      {c.failedPayments > 0 ? (
                        <span className="inline-flex items-center font-mono text-xs font-semibold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
                          {c.failedPayments}
                        </span>
                      ) : (
                        <span className="font-mono text-xs text-slate-500">0</span>
                      )}
                    </td>

                    {/* Total Value */}
                    <td className="px-6 py-4 font-mono font-bold text-white">
                      {formatCurrency(c.totalValue)}
                    </td>

                    {/* Created */}
                    <td className="px-6 py-4 text-xs text-slate-400 font-mono">
                      {formatDate(c.createdAt)}
                    </td>

                    {/* Action */}
                    <td className="px-6 py-4 text-right">
                      <Link
                        href={`/dashboard/customers/${c.id}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 px-3 py-1.5 rounded-lg"
                      >
                        <span>View</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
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
