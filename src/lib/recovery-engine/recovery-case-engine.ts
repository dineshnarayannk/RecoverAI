import prisma from "@/lib/db/prisma";
import { PaymentStatus, RecoveryCaseStatus } from "@prisma/client";
import { calculateRecoveryScore } from "./recovery-score";

export interface CaseCreationSummary {
  scannedPayments: number;
  existingCases: number;
  createdCases: number;
}

/**
 * Scans failed/unpaid payments and creates RecoveryCase records.
 * Uses the Explainable Recovery Scoring Engine to evaluate recovery scores dynamically
 * and prevents duplicate case entries.
 */
export async function createRecoveryCasesForFailedPayments(
  userId?: string
): Promise<CaseCreationSummary> {
  const whereClause: any = {
    status: {
      in: [PaymentStatus.FAILED, PaymentStatus.PENDING],
    },
  };

  if (userId) {
    whereClause.customer = { userId };
  }

  // Retrieve eligible failed or pending payments with attached recovery cases
  const eligiblePayments = await prisma.payment.findMany({
    where: whereClause,
    include: {
      recoveryCase: true,
      customer: true,
    },
  });

  let existingCases = 0;
  let createdCases = 0;

  for (const payment of eligiblePayments) {
    // 1. Check whether payment already has an attached RecoveryCase
    if (payment.recoveryCase) {
      existingCases++;
      continue;
    }

    // Load customer payment history and active cases count for scoring
    const [customerPastPayments, activeCasesCount] = await Promise.all([
      prisma.payment.findMany({
        where: { customerId: payment.customerId },
        orderBy: { createdAt: "desc" },
      }),
      prisma.recoveryCase.count({
        where: {
          payment: { customerId: payment.customerId },
          status: {
            in: [
              RecoveryCaseStatus.OPEN,
              RecoveryCaseStatus.IN_PROGRESS,
              RecoveryCaseStatus.ESCALATED,
            ],
          },
        },
      }),
    ]);

    // Calculate dynamic explainable score breakdown
    const breakdown = calculateRecoveryScore({
      currentPayment: {
        id: payment.id,
        amount: Number(payment.amount),
        currency: payment.currency,
        status: payment.status,
        createdAt: payment.createdAt,
        failureReason: payment.failureReason,
      },
      customerPastPayments,
      activeRecoveryCasesCount: activeCasesCount,
    });

    // 2. Create missing RecoveryCase with calculated score, level, and action
    await prisma.recoveryCase.create({
      data: {
        paymentId: payment.id,
        recoveryScore: breakdown.value,
        recoveryLevel: breakdown.level,
        status: RecoveryCaseStatus.OPEN,
        recommendedAction: breakdown.recommendedAction,
      },
    });

    createdCases++;
  }

  return {
    scannedPayments: eligiblePayments.length,
    existingCases,
    createdCases,
  };
}

export default createRecoveryCasesForFailedPayments;
