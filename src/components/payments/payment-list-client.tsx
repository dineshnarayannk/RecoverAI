"use client";

import React, { useState, useEffect } from "react";
import { PaymentTable } from "./payment-table";
import { PaymentItem } from "@/types/payment";

interface PaymentListClientProps {
  initialPayments: PaymentItem[];
  initialTotalCount: number;
  initialPage: number;
  initialTotalPages: number;
}

export function PaymentListClient({
  initialPayments,
  initialTotalCount,
  initialPage,
  initialTotalPages,
}: PaymentListClientProps) {
  const [payments, setPayments] = useState<PaymentItem[]>(initialPayments);
  const [activeStatus, setActiveStatus] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(initialPage);
  const [totalCount, setTotalCount] = useState(initialTotalCount);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const handler = setTimeout(() => {
      fetchPayments(activeStatus, searchQuery, page);
    }, 300);

    return () => clearTimeout(handler);
  }, [activeStatus, searchQuery, page]);

  async function fetchPayments(status: string, q: string, p: number) {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      if (status !== "ALL") params.set("status", status);
      if (q) params.set("search", q);
      params.set("page", p.toString());
      params.set("limit", "10");

      const res = await fetch(`/api/payments?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setPayments(data.payments);
        setTotalCount(data.totalCount);
        setTotalPages(data.totalPages);
      }
    } catch (err) {
      console.error("Error searching payments:", err);
    } finally {
      setIsLoading(false);
    }
  }

  const handleStatusChange = (status: string) => {
    setActiveStatus(status);
    setPage(1);
  };

  const handleSearchChange = (q: string) => {
    setSearchQuery(q);
    setPage(1);
  };

  return (
    <div className={isLoading ? "opacity-70 transition-opacity" : ""}>
      <PaymentTable
        payments={payments}
        activeStatus={activeStatus}
        onStatusChange={handleStatusChange}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        totalCount={totalCount}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
      />
    </div>
  );
}
