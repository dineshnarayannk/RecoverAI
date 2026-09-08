import prisma from "@/lib/db/prisma";
import { generateAIRecoveryDecision, AIRecoveryInput } from "@/lib/ai/gemini";
import { calculateRecoveryScore } from "@/lib/recovery-engine/recovery-score";
import { PaymentStatus, RecoveryCaseStatus } from "@prisma/client";

export class AIRecoveryService {
  /**
   * Executes server-side Gemini AI analysis for a specified RecoveryCase.
   * Verifies authenticated user ownership, computes AI context, calls Gemini,
   * and persists structured AIDecision in the database.
   */
  static async analyzeRecoveryCaseWithAI(
    userId: string,
    caseId: string
  ) {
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
          take: 5,
        },
        recoveryActions: {
          orderBy: { createdAt: "desc" },
          take: 5,
        },
      },
    });

    if (!rc) {
      throw new Error("Recovery case not found or access denied.");
    }

    const customerId = rc.payment.customerId;

    // Load customer payment history and active cases count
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

    // Compute explainable score breakdown for AI context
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

    const totalPayments = customerPastPayments.length;
    const successfulPayments = customerPastPayments.filter(
      (p) => p.status === PaymentStatus.SUCCESS
    ).length;
    const failedPayments = customerPastPayments.filter(
      (p) => p.status === PaymentStatus.FAILED
    ).length;

    // Build structured AI Input payload (excluding sensitive tokens/keys)
    const aiInput: AIRecoveryInput = {
      customer: {
        name: rc.payment.customer.name,
        email: rc.payment.customer.email,
        phone: rc.payment.customer.phone,
        paymentHistorySummary: {
          totalPayments,
          successfulPayments,
          failedPayments,
        },
      },
      currentPayment: {
        amount: Number(rc.payment.amount),
        currency: rc.payment.currency,
        status: rc.payment.status,
        failureReason: rc.payment.failureReason,
        paymentMethod: rc.payment.paymentMethod,
        createdAt: rc.payment.createdAt.toISOString(),
      },
      recoveryScore: {
        value: scoreBreakdown.value,
        level: scoreBreakdown.level,
        recommendedAction: scoreBreakdown.recommendedAction,
        factors: scoreBreakdown.factors,
      },
      previousRecoveryActivity: {
        numberOfAttempts: rc.recoveryActions.length,
        previousOutcomes: rc.recoveryActions.map(
          (a) => `${a.actionType}: ${a.status}`
        ),
      },
    };

    // Execute Gemini AI Recovery Agent decision logic
    const aiOutput = await generateAIRecoveryDecision(aiInput);

    if (!aiOutput) {
      throw new Error("AI analysis unavailable. Please check GEMINI_API_KEY configuration.");
    }

    // Persist structured AIDecision in database
    const newDecision = await prisma.aIDecision.create({
      data: {
        recoveryCaseId: caseId,
        recommendedAction: aiOutput.recommendedAction,
        recommendedTiming: aiOutput.recommendedTiming,
        confidence: aiOutput.confidence,
        reasoning: aiOutput.reasoning,
        generatedMessage: aiOutput.generatedMessage,
      },
    });

    // Update RecoveryCase recommendedAction in DB to reflect AI decision
    await prisma.recoveryCase.update({
      where: { id: caseId },
      data: {
        recommendedAction: aiOutput.recommendedAction,
      },
    });

    return newDecision;
  }
}

export default AIRecoveryService;
