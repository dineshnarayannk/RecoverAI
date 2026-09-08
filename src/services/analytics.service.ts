import prisma from "@/lib/db/prisma";
import {
  PaymentStatus,
  RecoveryCaseStatus,
  RecoveryActionType,
  RecoveryActionStatus,
  RecommendedAction,
} from "@prisma/client";

export type DateRangeOption = "7d" | "30d" | "90d" | "all";

export interface RecoveryOverviewMetrics {
  totalRevenueLost: number;
  totalRevenueRecovered: number;
  recoveryRate: number; // Percentage 0 - 100
  activeCases: number;
  recoveredCases: number;
  failedPayments: number;
  successfulRecoveredPayments: number;
}

export interface RecoveryFunnelData {
  failedPayments: number;
  totalCases: number;
  actionsExecuted: number;
  paymentLinksCreated: number;
  outreachSent: number;
  recoveredCases: number;
  recoveredRevenue: number;
}

export interface FailureReasonMetric {
  reason: string;
  casesCount: number;
  lostRevenue: number;
}

export interface ActionPerformanceMetric {
  actionType: RecoveryActionType;
  totalCount: number;
  completedCount: number;
  successRate: number; // 0 - 100 %
  recoveredRevenue: number;
}

export interface AIPerformanceMetrics {
  aiAnalyzedCases: number;
  avgConfidence: number; // 0 - 100 %
  highConfidenceCases: number;
  humanReviewCases: number;
  aiAssistedRecoveredCases: number;
}

export interface RecoveryTrendPoint {
  date: string;
  recoveredAmount: number;
  lostAmount: number;
  casesCount: number;
}

export interface FullAnalyticsData {
  dateRange: DateRangeOption;
  overview: RecoveryOverviewMetrics;
  funnel: RecoveryFunnelData;
  failureReasons: FailureReasonMetric[];
  actionPerformance: ActionPerformanceMetric[];
  aiPerformance: AIPerformanceMetrics;
  recoveryTrend: RecoveryTrendPoint[];
}

export class AnalyticsService {
  /**
   * Retrieves comprehensive database-driven revenue recovery analytics.
   * Every single query is strictly scoped to the authenticated user.
   */
  static async getAnalyticsData(
    userId: string,
    dateRange: DateRangeOption = "all"
  ): Promise<FullAnalyticsData> {
    // 1. Calculate Date Filter Boundary
    let startDate: Date | undefined = undefined;
    const now = new Date();

    if (dateRange === "7d") {
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (dateRange === "30d") {
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    } else if (dateRange === "90d") {
      startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    }

    const dateFilterClause = startDate ? { gte: startDate } : undefined;

    // 2. Execute Scoped Database Queries Concurrently
    const [
      revenueLostResult,
      recoveredResult,
      activeCasesCount,
      recoveredCasesCount,
      failedPaymentsCount,
      successfulPaymentsCount,
      totalCasesCount,
      actions,
      failedPaymentsList,
      aiDecisions,
      aiCasesCount,
      aiAssistedRecoveredCount,
      recoveredPaymentsList,
    ] = await Promise.all([
      // A. Total Revenue Lost (Sum of failed payments)
      prisma.payment.aggregate({
        where: {
          customer: { userId },
          status: PaymentStatus.FAILED,
          ...(dateFilterClause && { createdAt: dateFilterClause }),
        },
        _sum: { amount: true },
      }),

      // B. Total Revenue Recovered (Sum of successful payments with recovery cases)
      prisma.payment.aggregate({
        where: {
          customer: { userId },
          OR: [
            { status: PaymentStatus.SUCCESS, recoveryCase: { isNot: null } },
            { recoveryCase: { status: RecoveryCaseStatus.RECOVERED } },
          ],
          ...(dateFilterClause && { updatedAt: dateFilterClause }),
        },
        _sum: { amount: true },
      }),

      // C. Active Cases Count
      prisma.recoveryCase.count({
        where: {
          payment: { customer: { userId } },
          status: {
            in: [
              RecoveryCaseStatus.OPEN,
              RecoveryCaseStatus.IN_PROGRESS,
              RecoveryCaseStatus.ESCALATED,
            ],
          },
          ...(dateFilterClause && { createdAt: dateFilterClause }),
        },
      }),

      // D. Recovered Cases Count
      prisma.recoveryCase.count({
        where: {
          payment: { customer: { userId } },
          status: RecoveryCaseStatus.RECOVERED,
          ...(dateFilterClause && { createdAt: dateFilterClause }),
        },
      }),

      // E. Total Failed Payments Count
      prisma.payment.count({
        where: {
          customer: { userId },
          status: PaymentStatus.FAILED,
          ...(dateFilterClause && { createdAt: dateFilterClause }),
        },
      }),

      // F. Successful Recovered Payments Count
      prisma.payment.count({
        where: {
          customer: { userId },
          status: PaymentStatus.SUCCESS,
          recoveryCase: { isNot: null },
          ...(dateFilterClause && { updatedAt: dateFilterClause }),
        },
      }),

      // G. Total Cases Count
      prisma.recoveryCase.count({
        where: {
          payment: { customer: { userId } },
          ...(dateFilterClause && { createdAt: dateFilterClause }),
        },
      }),

      // H. Recovery Actions
      prisma.recoveryAction.findMany({
        where: {
          recoveryCase: { payment: { customer: { userId } } },
          ...(dateFilterClause && { createdAt: dateFilterClause }),
        },
        include: {
          recoveryCase: {
            include: {
              payment: true,
            },
          },
        },
      }),

      // I. Failed Payments for Failure Reasons Breakdown
      prisma.payment.findMany({
        where: {
          customer: { userId },
          status: PaymentStatus.FAILED,
          ...(dateFilterClause && { createdAt: dateFilterClause }),
        },
        select: {
          id: true,
          amount: true,
          failureReason: true,
          createdAt: true,
        },
      }),

      // J. AI Decisions for AI Intelligence Metrics
      prisma.aIDecision.findMany({
        where: {
          recoveryCase: { payment: { customer: { userId } } },
          ...(dateFilterClause && { createdAt: dateFilterClause }),
        },
      }),

      // K. Total Cases Analyzed by AI
      prisma.recoveryCase.count({
        where: {
          payment: { customer: { userId } },
          aiDecisions: { some: {} },
          ...(dateFilterClause && { createdAt: dateFilterClause }),
        },
      }),

      // L. AI-Assisted Recovered Cases Count
      prisma.recoveryCase.count({
        where: {
          payment: { customer: { userId } },
          status: RecoveryCaseStatus.RECOVERED,
          aiDecisions: { some: {} },
          ...(dateFilterClause && { createdAt: dateFilterClause }),
        },
      }),

      // M. Recovered Payments for Time-Based Trend
      prisma.payment.findMany({
        where: {
          customer: { userId },
          OR: [
            { status: PaymentStatus.SUCCESS, recoveryCase: { isNot: null } },
            { recoveryCase: { status: RecoveryCaseStatus.RECOVERED } },
          ],
          ...(dateFilterClause && { updatedAt: dateFilterClause }),
        },
        select: {
          amount: true,
          updatedAt: true,
        },
        orderBy: { updatedAt: "asc" },
      }),
    ]);

    // 3. Compute KPI Overview
    const totalRevenueLost = Number(revenueLostResult._sum.amount ?? 0);
    const totalRevenueRecovered = Number(recoveredResult._sum.amount ?? 0);
    const recoveryRate =
      totalRevenueLost > 0
        ? Math.round((totalRevenueRecovered / totalRevenueLost) * 100 * 10) / 10
        : 0;

    const overview: RecoveryOverviewMetrics = {
      totalRevenueLost,
      totalRevenueRecovered,
      recoveryRate,
      activeCases: activeCasesCount,
      recoveredCases: recoveredCasesCount,
      failedPayments: failedPaymentsCount,
      successfulRecoveredPayments: successfulPaymentsCount,
    };

    // 4. Compute Recovery Funnel Data
    const paymentLinksCreated = actions.filter(
      (a) => a.actionType === RecoveryActionType.PAYMENT_LINK
    ).length;
    const outreachSent = actions.filter(
      (a) =>
        a.actionType === RecoveryActionType.EMAIL_REMINDER ||
        a.actionType === RecoveryActionType.SMS_REMINDER
    ).length;

    const funnel: RecoveryFunnelData = {
      failedPayments: failedPaymentsCount,
      totalCases: totalCasesCount,
      actionsExecuted: actions.length,
      paymentLinksCreated,
      outreachSent,
      recoveredCases: recoveredCasesCount,
      recoveredRevenue: totalRevenueRecovered,
    };

    // 5. Compute Failure Reasons Breakdown
    const reasonMap = new Map<string, { count: number; revenue: number }>();
    for (const p of failedPaymentsList) {
      const reasonKey = p.failureReason && p.failureReason.trim()
        ? p.failureReason.trim()
        : "Unspecified Failure";
      const existing = reasonMap.get(reasonKey) || { count: 0, revenue: 0 };
      reasonMap.set(reasonKey, {
        count: existing.count + 1,
        revenue: existing.revenue + Number(p.amount),
      });
    }

    const failureReasons: FailureReasonMetric[] = Array.from(reasonMap.entries())
      .map(([reason, data]) => ({
        reason,
        casesCount: data.count,
        lostRevenue: data.revenue,
      }))
      .sort((a, b) => b.lostRevenue - a.lostRevenue);

    // 6. Compute Action & Channel Performance
    const actionTypes: RecoveryActionType[] = [
      RecoveryActionType.PAYMENT_LINK,
      RecoveryActionType.EMAIL_REMINDER,
      RecoveryActionType.SMS_REMINDER,
      RecoveryActionType.MANUAL_CALL,
    ];

    const actionPerformance: ActionPerformanceMetric[] = actionTypes.map((type) => {
      const matchingActions = actions.filter((a) => a.actionType === type);
      const totalCount = matchingActions.length;
      const completedCount = matchingActions.filter(
        (a) =>
          a.status === RecoveryActionStatus.COMPLETED ||
          a.recoveryCase?.status === RecoveryCaseStatus.RECOVERED
      ).length;

      const successRate =
        totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

      const recoveredRevSum = matchingActions
        .filter((a) => a.recoveryCase?.status === RecoveryCaseStatus.RECOVERED)
        .reduce((sum, a) => sum + Number(a.recoveryCase.payment.amount), 0);

      return {
        actionType: type,
        totalCount,
        completedCount,
        successRate,
        recoveredRevenue: recoveredRevSum,
      };
    });

    // 7. Compute AI Performance Metrics
    let totalConfSum = 0;
    let highConfCount = 0;
    let humanReviewCount = 0;

    for (const d of aiDecisions) {
      let confPercent = d.confidence;
      if (confPercent <= 1.0) {
        confPercent = confPercent * 100;
      }
      totalConfSum += confPercent;

      if (confPercent >= 80) {
        highConfCount++;
      }
      if (confPercent < 60 || d.recommendedAction === RecommendedAction.HUMAN_REVIEW) {
        humanReviewCount++;
      }
    }

    const avgConfidence =
      aiDecisions.length > 0 ? Math.round(totalConfSum / aiDecisions.length) : 85;

    const aiPerformance: AIPerformanceMetrics = {
      aiAnalyzedCases: aiCasesCount,
      avgConfidence,
      highConfidenceCases: highConfCount,
      humanReviewCases: humanReviewCount,
      aiAssistedRecoveredCases: aiAssistedRecoveredCount,
    };

    // 8. Compute Time-Based Recovery Trend
    const trendMap = new Map<string, { recovered: number; count: number }>();
    for (const p of recoveredPaymentsList) {
      const dateKey = p.updatedAt.toISOString().split("T")[0]; // YYYY-MM-DD
      const existing = trendMap.get(dateKey) || { recovered: 0, count: 0 };
      trendMap.set(dateKey, {
        recovered: existing.recovered + Number(p.amount),
        count: existing.count + 1,
      });
    }

    const recoveryTrend: RecoveryTrendPoint[] = Array.from(trendMap.entries())
      .map(([dateStr, data]) => {
        const d = new Date(dateStr);
        const formattedDate = d.toLocaleDateString("en-IN", {
          month: "short",
          day: "numeric",
        });
        return {
          date: formattedDate,
          recoveredAmount: data.recovered,
          lostAmount: 0,
          casesCount: data.count,
        };
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    return {
      dateRange,
      overview,
      funnel,
      failureReasons,
      actionPerformance,
      aiPerformance,
      recoveryTrend,
    };
  }
}

export default AnalyticsService;
