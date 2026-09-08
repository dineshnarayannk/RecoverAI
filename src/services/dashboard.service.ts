import prisma from "@/lib/db/prisma";
import { PaymentStatus, RecoveryCaseStatus } from "@prisma/client";
import {
  DashboardDataResponse,
  DashboardMetrics,
  RecentActionItem,
  RecoveryOverviewItem,
} from "@/types/dashboard";

export class DashboardService {
  /**
   * Retrieves full aggregated dashboard statistics and overview records
   * for the specified authenticated user.
   */
  static async getDashboardData(userId: string): Promise<DashboardDataResponse> {
    // 1. Total Customers belonging to the authenticated user
    const totalCustomersPromise = prisma.customer.count({
      where: { userId },
    });

    // 2. Total Payments belonging to user's customers
    const totalPaymentsPromise = prisma.payment.count({
      where: { customer: { userId } },
    });

    // 3. Failed Payments count
    const failedPaymentsCountPromise = prisma.payment.count({
      where: {
        customer: { userId },
        status: PaymentStatus.FAILED,
      },
    });

    // 4. Aggregate Total Revenue Lost (sum of all failed payments for user)
    const revenueLostAggregatePromise = prisma.payment.aggregate({
      where: {
        customer: { userId },
        status: PaymentStatus.FAILED,
      },
      _sum: {
        amount: true,
      },
    });

    // 5. Aggregate Recovered Amount (payments marked as SUCCESS that had recovery or recovery cases marked RECOVERED)
    const recoveredAggregatePromise = prisma.payment.aggregate({
      where: {
        customer: { userId },
        OR: [
          { status: PaymentStatus.SUCCESS, recoveryCase: { isNot: null } },
          { recoveryCase: { status: RecoveryCaseStatus.RECOVERED } },
        ],
      },
      _sum: {
        amount: true,
      },
    });

    // 6. Active Recovery Cases (cases not completed/recovered)
    const activeCasesCountPromise = prisma.recoveryCase.count({
      where: {
        payment: { customer: { userId } },
        status: {
          in: [
            RecoveryCaseStatus.OPEN,
            RecoveryCaseStatus.IN_PROGRESS,
            RecoveryCaseStatus.ESCALATED,
          ],
        },
      },
    });

    // 7. Retrieve top 10 Recovery Cases for user's customers
    const recoveryCasesPromise = prisma.recoveryCase.findMany({
      where: {
        payment: { customer: { userId } },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 10,
      include: {
        payment: {
          include: {
            customer: true,
          },
        },
      },
    });

    // 8. Retrieve top 10 Recent Recovery Actions for user's customers
    const recentActionsPromise = prisma.recoveryAction.findMany({
      where: {
        recoveryCase: {
          payment: {
            customer: { userId },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 10,
      include: {
        recoveryCase: {
          include: {
            payment: {
              include: {
                customer: true,
              },
            },
          },
        },
      },
    });

    // Resolve all queries concurrently for maximum database efficiency
    const [
      customers,
      totalPayments,
      failedPayments,
      revenueLostResult,
      recoveredResult,
      activeCases,
      rawCases,
      rawActions,
    ] = await Promise.all([
      totalCustomersPromise,
      totalPaymentsPromise,
      failedPaymentsCountPromise,
      revenueLostAggregatePromise,
      recoveredAggregatePromise,
      activeCasesCountPromise,
      recoveryCasesPromise,
      recentActionsPromise,
    ]);

    const totalRevenueLost = Number(revenueLostResult._sum.amount ?? 0);
    const recoveredAmount = Number(recoveredResult._sum.amount ?? 0);

    // Calculate Recovery Rate safely avoiding division by zero
    const recoveryRate =
      totalRevenueLost > 0
        ? Math.round((recoveredAmount / totalRevenueLost) * 100 * 10) / 10
        : 0;

    const metrics: DashboardMetrics = {
      totalRevenueLost,
      recoveredAmount,
      recoveryRate,
      activeCases,
      customers,
      totalPayments,
      failedPayments,
    };

    // Format Recovery Cases
    const recoveryCases: RecoveryOverviewItem[] = rawCases.map((rc) => ({
      id: rc.id,
      paymentId: rc.paymentId,
      customerName: rc.payment.customer.name,
      customerEmail: rc.payment.customer.email,
      amount: Number(rc.payment.amount),
      currency: rc.payment.currency,
      recoveryScore: rc.recoveryScore,
      recoveryLevel: rc.recoveryLevel as any,
      status: rc.status as any,
      recommendedAction: rc.recommendedAction as any,
      createdAt: rc.createdAt.toISOString(),
      updatedAt: rc.updatedAt.toISOString(),
    }));

    // Format Recent Actions
    const recentActions: RecentActionItem[] = rawActions.map((ra) => ({
      id: ra.id,
      recoveryCaseId: ra.recoveryCaseId,
      actionType: ra.actionType as any,
      status: ra.status as any,
      customerName: ra.recoveryCase.payment.customer.name,
      paymentAmount: Number(ra.recoveryCase.payment.amount),
      currency: ra.recoveryCase.payment.currency,
      paymentLinkId: ra.paymentLinkId,
      paymentLinkUrl: ra.paymentLinkUrl,
      executedAt: ra.executedAt ? ra.executedAt.toISOString() : null,
      createdAt: ra.createdAt.toISOString(),
    }));

    return {
      metrics,
      recoveryCases,
      recentActions,
    };
  }
}

export default DashboardService;
