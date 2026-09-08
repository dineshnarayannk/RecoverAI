"use client";

import React, { useState, useEffect } from "react";
import { RecoveryTable } from "./recovery-table";
import { RecoveryStats } from "./recovery-stats";
import { RecoveryCaseItem, RecoveryStatistics } from "@/types/recovery";

interface RecoveryListClientProps {
  initialCases: RecoveryCaseItem[];
  initialStats: RecoveryStatistics;
  initialTotalCount: number;
  initialPage: number;
  initialTotalPages: number;
}

export function RecoveryListClient({
  initialCases,
  initialStats,
  initialTotalCount,
  initialPage,
  initialTotalPages,
}: RecoveryListClientProps) {
  const [cases, setCases] = useState<RecoveryCaseItem[]>(initialCases);
  const [stats, setStats] = useState<RecoveryStatistics>(initialStats);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [levelFilter, setLevelFilter] = useState("ALL");
  const [actionFilter, setActionFilter] = useState("ALL");
  const [page, setPage] = useState(initialPage);
  const [totalCount, setTotalCount] = useState(initialTotalCount);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [isLoading, setIsLoading] = useState(false);

  const fetchCases = React.useCallback(async (st: string, lvl: string, act: string, p: number) => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      if (st !== "ALL") params.set("status", st);
      if (lvl !== "ALL") params.set("recoveryLevel", lvl);
      if (act !== "ALL") params.set("recommendedAction", act);
      params.set("page", p.toString());
      params.set("limit", "10");

      const res = await fetch(`/api/recovery-cases?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setCases(data.cases);
        setStats(data.stats);
        setTotalCount(data.totalCount);
        setTotalPages(data.totalPages);
      }
    } catch (err) {
      console.error("Error fetching recovery cases:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCases(statusFilter, levelFilter, actionFilter, page);
  }, [statusFilter, levelFilter, actionFilter, page, fetchCases]);

  const handleStatusChange = (st: string) => {
    setStatusFilter(st);
    setPage(1);
  };

  const handleLevelChange = (lvl: string) => {
    setLevelFilter(lvl);
    setPage(1);
  };

  const handleActionChange = (act: string) => {
    setActionFilter(act);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Top Header Metrics */}
      <RecoveryStats stats={stats} />

      {/* Main Table */}
      <div className={isLoading ? "opacity-70 transition-opacity" : ""}>
        <RecoveryTable
          cases={cases}
          statusFilter={statusFilter}
          onStatusChange={handleStatusChange}
          levelFilter={levelFilter}
          onLevelChange={handleLevelChange}
          actionFilter={actionFilter}
          onActionChange={handleActionChange}
          totalCount={totalCount}
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
