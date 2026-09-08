import prisma from "@/lib/db/prisma";
import {
  RecoveryLevel,
  RecoveryCaseStatus,
  RecommendedAction,
  PaymentStatus,
} from "@prisma/client";
import {
  RecoveryCaseDetailsData,
  RecoveryCaseItem,
  RecoveryCaseListResponse,
  RecoveryFilters,
  RecoveryStatistics,
} from "@/types/recovery";

export class RecoveryCaseService {
  /**
   * Get paginated recovery cases and aggregated metrics for the authenticated user.
   */
  static async getRecoveryCases(
    userId: string,
    filters?: RecoveryFilters
  ): Promise<RecoveryCaseListResponse> {
    const pageNum = Math.max(1, filters?.page || 1);
    const limitNum = Math.min(100, Math.max(1, filters?.limit || 10));
    const skip = (pageNum - 1) * limitNum;

    // Base user-ownership filter
    const userWhereClause: any = {
      payment: {
        customer: {
          userId,
        },
      },
    };

    // Filter clause
    const filterWhereClause: any = { ...userWhereClause };

    if (filters?.status && filters.status !== "ALL") {
      if (Object.values(RecoveryCaseStatus).includes(filters.status as RecoveryCaseStatus)) {
        filterWhereClause.status = filters.status as RecoveryCaseStatus;
      }
    }

    if (filters?.recoveryLevel && filters.recoveryLevel !== "ALL") {
      if (Object.values(RecoveryLevel).includes(filters.recoveryLevel as RecoveryLevel)) {
        filterWhereClause.recoveryLevel = filters.recoveryLevel as RecoveryLevel;
      }
    }

    if (filters?.recommendedAction && filters.recommendedAction !== "ALL") {
      if (Object.values(RecommendedAction).includes(filters.recommendedAction as RecommendedAction)) {
        filterWhereClause.recommendedAction = filters.recommendedAction as RecommendedAction;
      }
    }

    // Run parallel queries for user metrics and filtered table cases
    const [
      totalUserCases,
      openCasesCount,
      highPriorityCount,
      recoveredCasesCount,
      potentialRevenueAggregate,
      filteredTotalCount,
      rawCases,
    ] = await Promise.all([
      prisma.recoveryCase.count({ where: userWhereClause }),
      prisma.recoveryCase.count({
        where: {
          ...userWhereClause,
          status: { in: [RecoveryCaseStatus.OPEN, RecoveryCaseStatus.IN_PROGRESS, RecoveryCaseStatus.ESCALATED] },
        },
      }),
      prisma.recoveryCase.count({
        where: {
          ...userWhereClause,
          recoveryLevel: RecoveryLevel.HIGH,
        },
      }),
      prisma.recoveryCase.count({
        where: {
          ...userWhereClause,
          status: RecoveryCaseStatus.RECOVERED,
        },
      }),
      prisma.payment.aggregate({
        where: {
          customer: { userId },
          recoveryCase: {
            status: {
              in: [RecoveryCaseStatus.OPEN, RecoveryCaseStatus.IN_PROGRESS, RecoveryCaseStatus.ESCALATED],
            },
          },
        },
        _sum: {
          amount: true,
        },
      }),
      prisma.recoveryCase.count({ where: filterWhereClause }),
      prisma.recoveryCase.findMany({
        where: filterWhereClause,
        orderBy: { createdAt: "desc" },
        skip,
        take: limitNum,
        include: {
          payment: {
            include: {
              customer: true,
            },
          },
        },
      }),
    ]);

    const stats: RecoveryStatistics = {
      totalCases: totalUserCases,
      openCases: openCasesCount,
      highPriorityCases: highPriorityCount,
      recoveredCases: recoveredCasesCount,
      potentialRevenue: Number(potentialRevenueAggregate._sum.amount ?? 0),
    };

    const cases: RecoveryCaseItem[] = rawCases.map((rc) => ({
      id: rc.id,
      paymentId: rc.paymentId,
      customerId: rc.payment.customerId,
      customerName: rc.payment.customer.name,
      customerEmail: rc.payment.customer.email,
      paymentAmount: Number(rc.payment.amount),
      currency: rc.payment.currency,
      paymentStatus: rc.payment.status,
      failureReason: rc.payment.failureReason,
      recoveryScore: rc.recoveryScore,
      recoveryLevel: rc.recoveryLevel,
      status: rc.status,
      recommendedAction: rc.recommendedAction,
      createdAt: rc.createdAt.toISOString(),
      updatedAt: rc.updatedAt.toISOString(),
    }));

    return {
      cases,
      stats,
      totalCount: filteredTotalCount,
      page: pageNum,
      totalPages: Math.ceil(filteredTotalCount / limitNum) || 1,
    };
  }

  /**
   * Get detailed recovery case record with payment, customer, AI decisions, and recovery actions.
   * Scoped strictly to authenticated user's ID.
   */
  static async getRecoveryCaseById(
    userId: string,
    caseId: string
  ): Promise<RecoveryCaseDetailsData | null> {
    const rc = await prisma.recoveryCase.findFirst({
      where: {
        id: caseId,
        payment: {
          customer: {
            userId,
          },
        },
      },
      include: {
        payment: {
          include: {
            customer: true,
          },
        },
        aiDecisions: {
          orderBy: { createdAt: "desc" },
        },
        recoveryActions: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!rc) {
      return null;
    }

    // Compute score breakdown dynamically for details view
    const [customerPastPayments, activeCasesCount] = await Promise.all([
      prisma.payment.findMany({
        where: { customerId: rc.payment.customerId },
        orderBy: { createdAt: "desc" },
      }),
      prisma.recoveryCase.count({
        where: {
          payment: { customerId: rc.payment.customerId },
          status: {
            in: [
              RecoveryCaseStatus.OPEN,
              RecoveryCaseStatus.IN_PROGRESS,
              RecoveryCaseStatus.ESCALATED,
            ],
          },
          id: { not: caseId },
        },
      }),
    ]);

    const { calculateRecoveryScore } = await import("@/lib/recovery-engine/recovery-score");
    const scoreBreakdown = calculateRecoveryScore({
      currentPayment: {
        id: rc.payment.id,
        amount: Number(rc.payment.amount),
        currency: rc.payment.currency,
        status: rc.payment.status,
        createdAt: rc.payment.createdAt,
        failureReason: rc.payment.failureReason,
      },
      customerPastPayments,
      activeRecoveryCasesCount: activeCasesCount,
    });

    return {
      id: rc.id,
      paymentId: rc.paymentId,
      customerId: rc.payment.customerId,
      customerName: rc.payment.customer.name,
      customerEmail: rc.payment.customer.email,
      customerPhone: rc.payment.customer.phone,
      paymentAmount: Number(rc.payment.amount),
      currency: rc.payment.currency,
      paymentStatus: rc.payment.status,
      paymentMethod: rc.payment.paymentMethod,
      failureReason: rc.payment.failureReason,
      externalPaymentId: rc.payment.externalPaymentId,
      paymentDate: rc.payment.createdAt.toISOString(),
      recoveryScore: rc.recoveryScore,
      recoveryLevel: rc.recoveryLevel,
      status: rc.status,
      recommendedAction: rc.recommendedAction,
      createdAt: rc.createdAt.toISOString(),
      updatedAt: rc.updatedAt.toISOString(),
      aiDecisions: rc.aiDecisions.map((ad) => ({
        id: ad.id,
        recommendedAction: ad.recommendedAction,
        recommendedTiming: ad.recommendedTiming,
        confidence: ad.confidence,
        reasoning: ad.reasoning,
        generatedMessage: ad.generatedMessage,
        createdAt: ad.createdAt.toISOString(),
      })),
      recoveryActions: rc.recoveryActions.map((ra) => ({
        id: ra.id,
        actionType: ra.actionType,
        status: ra.status,
        paymentLinkId: ra.paymentLinkId,
        paymentLinkUrl: ra.paymentLinkUrl,
        executedAt: ra.executedAt ? ra.executedAt.toISOString() : null,
        completedAt: ra.completedAt ? ra.completedAt.toISOString() : null,
        createdAt: ra.createdAt.toISOString(),
      })),
      scoreBreakdown,
    };
  }

  /**
   * Create a recovery case for a specific payment owned by user (idempotent).
   */
  static async createRecoveryCaseForPayment(
    userId: string,
    paymentId: string
  ) {
    const payment = await prisma.payment.findFirst({
      where: {
        id: paymentId,
        customer: { userId },
      },
      include: {
        recoveryCase: true,
      },
    });

    if (!payment) {
      throw new Error("Payment not found or access denied.");
    }

    if (payment.status !== PaymentStatus.FAILED && payment.status !== PaymentStatus.PENDING) {
      throw new Error("Only failed or pending payments qualify for recovery case creation.");
    }

    if (payment.recoveryCase) {
      return payment.recoveryCase;
    }

    return prisma.recoveryCase.create({
      data: {
        paymentId: payment.id,
        recoveryScore: 50, // Initial default score before Step 9 engine evaluation
        recoveryLevel: RecoveryLevel.MEDIUM,
        status: RecoveryCaseStatus.OPEN,
        recommendedAction: RecommendedAction.SEND_REMINDER,
      },
    });
  }

  /**
   * Update the status of a recovery case owned by user.
   */
  static async updateRecoveryCaseStatus(
    userId: string,
    caseId: string,
    status: RecoveryCaseStatus
  ) {
    const existing = await prisma.recoveryCase.findFirst({
      where: {
        id: caseId,
        payment: { customer: { userId } },
      },
    });

    if (!existing) {
      throw new Error("Recovery case not found or access denied.");
    }

    return prisma.recoveryCase.update({
      where: { id: caseId },
      data: { status },
    });
  }
}

export default RecoveryCaseService;
