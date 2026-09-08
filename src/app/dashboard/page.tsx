import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/auth";
import { DashboardService } from "@/services/dashboard.service";
import { AnalyticsService } from "@/services/analytics.service";
import { StatsCard } from "@/components/dashboard/stats-card";
import { RecoveryOverview } from "@/components/dashboard/recovery-overview";
import { RecentActions } from "@/components/dashboard/recent-actions";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { AnalyticsView } from "@/components/dashboard/analytics-view";
import {
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  Users,
  CreditCard,
  ArrowUpRight,
  ShieldCheck,
  Database,
  Cpu,
} from "lucide-react";
import Link from "next/link";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  let dashboardData = null;
  let analyticsData = null;
  let fetchError = false;

  try {
    const [dData, aData] = await Promise.all([
      DashboardService.getDashboardData(user.id),
      AnalyticsService.getAnalyticsData(user.id, "all"),
    ]);
    dashboardData = dData;
    analyticsData = aData;
  } catch (error) {
    console.error("❌ Error loading dashboard analytics server-side:", error);
    fetchError = true;
  }

  const metrics = dashboardData?.metrics || {
    totalRevenueLost: 0,
    recoveredAmount: 0,
    recoveryRate: 0,
    activeCases: 0,
    customers: 0,
    totalPayments: 0,
    failedPayments: 0,
  };

  return (
    <div className="space-y-8">
      {/* Error Alert Banner if DB Query Fails */}
      {fetchError && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-rose-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" />
            <span>
              Database connectivity issue encountered while fetching metrics. Showing cached state.
            </span>
          </div>
        </div>
      )}

      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900/90 via-slate-900/60 to-slate-950 p-6 sm:p-8 backdrop-blur-xl">
        <div className="pointer-events-none absolute right-0 top-0 -mr-16 -mt-16 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 -mb-16 h-48 w-48 rounded-full bg-cyan-500/10 blur-3xl" />

        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium text-emerald-300">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            <span>Real-time TiDB Database Connected</span>
          </div>

          <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Welcome back, <span className="text-emerald-400">{user.name}</span>
          </h1>

          <p className="mt-1 text-xs text-slate-400">
            Logged in as <span className="text-slate-300 font-medium">{user.email}</span>
          </p>
        </div>
      </div>

      {/* Primary Metrics Grid (4 Main Cards) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* 1. Total Revenue Lost */}
        <StatsCard
          title="Total Revenue Lost"
          value={formatCurrency(metrics.totalRevenueLost)}
          subtitle={`${metrics.failedPayments} failed payments recorded`}
          icon={AlertTriangle}
          accentColor="rose"
          badge="At Risk"
        />

        {/* 2. Total Recovered Amount */}
        <StatsCard
          title="Recovered Amount"
          value={formatCurrency(metrics.recoveredAmount)}
          subtitle="Successful recovery dispatches"
          icon={CheckCircle2}
          accentColor="emerald"
          badge="Recovered"
        />

        {/* 3. Recovery Rate */}
        <StatsCard
          title="Recovery Rate"
          value={`${metrics.recoveryRate}%`}
          subtitle="Efficiency calculation"
          icon={TrendingUp}
          accentColor="cyan"
          trend={{
            value: `${metrics.recoveryRate}% efficiency`,
            positive: metrics.recoveryRate > 0,
          }}
        />

        {/* 4. Active Recovery Cases */}
        <StatsCard
          title="Active Cases"
          value={metrics.activeCases}
          subtitle="Cases requiring action"
          icon={Cpu}
          accentColor="amber"
          badge="Active"
        />
      </div>

      {/* Secondary Metrics Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatsCard
          title="Total Customers"
          value={metrics.customers}
          subtitle="Registered business clients"
          icon={Users}
          accentColor="indigo"
        />
        <StatsCard
          title="Total Transactions"
          value={metrics.totalPayments}
          subtitle="All payment attempts tracked"
          icon={CreditCard}
          accentColor="purple"
        />
        <StatsCard
          title="Failed Payments"
          value={metrics.failedPayments}
          subtitle="Failed transaction attempts"
          icon={AlertTriangle}
          accentColor="rose"
        />
      </div>

      {/* Pipeline Efficiency & Chart Summary */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RecoveryOverview cases={dashboardData?.recoveryCases || []} />
        </div>
        <div>
          <RevenueChart
            totalRevenueLost={metrics.totalRevenueLost}
            recoveredAmount={metrics.recoveredAmount}
            recoveryRate={metrics.recoveryRate}
          />
        </div>
      </div>

      {/* Revenue Recovery Analytics & Intelligence Module */}
      <AnalyticsView initialAnalytics={analyticsData} />

      {/* Recent Actions Audit Log */}
      <div>
        <RecentActions actions={dashboardData?.recentActions || []} />
      </div>

      {/* Foundation Modules Ready */}
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
          Architecture Status
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                <CheckCircle2 className="h-3 w-3" /> Active
              </span>
            </div>
            <h3 className="mt-3 text-sm font-semibold text-white">Auth & User Scope</h3>
            <p className="mt-1 text-xs text-slate-400">
              JWT sessions with strict user-scoped relational filtering.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
                <Database className="h-4 w-4" />
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-full">
                <CheckCircle2 className="h-3 w-3" /> Connected
              </span>
            </div>
            <h3 className="mt-3 text-sm font-semibold text-white">Prisma / TiDB Database</h3>
            <p className="mt-1 text-xs text-slate-400">
              Real-time aggregation queries for metrics, cases, and action logs.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
                <Cpu className="h-4 w-4" />
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full">
                Step 6 Complete
              </span>
            </div>
            <h3 className="mt-3 text-sm font-semibold text-white">Database Integration</h3>
            <p className="mt-1 text-xs text-slate-400">
              Dashboard connected directly to Prisma data store.
            </p>
          </div>
        </div>
      </div>

      {/* Footer link */}
      <div className="flex items-center justify-between rounded-2xl border border-slate-800/80 bg-slate-900/30 px-6 py-4">
        <span className="text-xs text-slate-400">
          RecoverAI Platform &bull; Real Database Enabled
        </span>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400 hover:text-emerald-300 transition-colors"
        >
          <span>View Public Landing Page</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
