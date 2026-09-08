import prisma from "@/lib/db/prisma";
import { RecoveryCaseStatus } from "@prisma/client";
import { calculateRecoveryScore } from "@/lib/recovery-engine/recovery-score";
import { ScoreBreakdown } from "@/types/recovery";

export class RecoveryScoringService {
  /**
   * Evaluates and updates the recovery score, level, and recommended action for a RecoveryCase.
   * Scoped strictly to the authenticated user.
   */
  static async scoreRecoveryCase(
    userId: string,
    caseId: string
  ): Promise<ScoreBreakdown> {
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
      },
    });

    if (!rc) {
      throw new Error("Recovery case not found or access denied.");
    }

    const customerId = rc.payment.customerId;

    // Retrieve historical payments for the customer
    const [customerPastPayments, activeCasesCount] = await Promise.all([
      prisma.payment.findMany({
        where: { customerId },
        orderBy: { createdAt: "desc" },
      }),
      prisma.recoveryCase.count({
        where: {
          payment: { customerId },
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

    // Calculate dynamic explainable score
    const breakdown = calculateRecoveryScore({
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

    // Persist calculated values back to database RecoveryCase
    await prisma.recoveryCase.update({
      where: { id: caseId },
      data: {
        recoveryScore: breakdown.value,
        recoveryLevel: breakdown.level,
        recommendedAction: breakdown.recommendedAction,
      },
    });

    return breakdown;
  }
}

export default RecoveryScoringService;
