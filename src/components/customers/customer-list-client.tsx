"use client";

import React, { useState, useEffect } from "react";
import { CustomerTable } from "./customer-table";
import { CustomerSummary } from "@/types/customer";

interface CustomerListClientProps {
  initialCustomers: CustomerSummary[];
  initialTotalCount: number;
  initialPage: number;
  initialTotalPages: number;
}

export function CustomerListClient({
  initialCustomers,
  initialTotalCount,
  initialPage,
  initialTotalPages,
}: CustomerListClientProps) {
  const [customers, setCustomers] = useState<CustomerSummary[]>(initialCustomers);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(initialPage);
  const [totalCount, setTotalCount] = useState(initialTotalCount);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Debounce API calls on search/page change
    const handler = setTimeout(() => {
      fetchCustomers(searchQuery, page);
    }, 300);

    return () => clearTimeout(handler);
  }, [searchQuery, page]);

  async function fetchCustomers(q: string, p: number) {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      if (q) params.set("search", q);
      params.set("page", p.toString());
      params.set("limit", "10");

      const res = await fetch(`/api/customers?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setCustomers(data.customers);
        setTotalCount(data.totalCount);
        setTotalPages(data.totalPages);
      }
    } catch (err) {
      console.error("Error searching customers:", err);
    } finally {
      setIsLoading(false);
    }
  }

  const handleSearchChange = (q: string) => {
    setSearchQuery(q);
    setPage(1);
  };

  return (
    <div className={isLoading ? "opacity-70 transition-opacity" : ""}>
      <CustomerTable
        customers={customers}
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
