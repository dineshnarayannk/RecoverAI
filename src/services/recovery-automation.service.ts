import prisma from "@/lib/db/prisma";
import {
  evaluateAutomationRules,
  AutomationDecisionResult,
} from "@/lib/recovery-engine/automation-engine";
import { RazorpayPaymentLinkService } from "@/services/razorpay-payment-link.service";
import {
  PaymentStatus,
  RecoveryActionStatus,
  RecoveryActionType,
  RecoveryCaseStatus,
} from "@prisma/client";

export class RecoveryAutomationService {
  /**
   * Evaluates recovery automation rules for a given RecoveryCase.
   * Scoped strictly to authenticated user.
   */
  static async getAutomationDecision(
    userId: string,
    caseId: string
  ): Promise<AutomationDecisionResult> {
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
          take: 1,
        },
        recoveryActions: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!rc) {
      throw new Error("Recovery case not found or access denied.");
    }

    const latestAiDecision = rc.aiDecisions[0] || null;

    return evaluateAutomationRules({
      caseId: rc.id,
      paymentId: rc.paymentId,
      customerId: rc.payment.customerId,
      paymentStatus: rc.payment.status,
      paymentAmount: Number(rc.payment.amount),
      caseStatus: rc.status,
      recoveryScore: rc.recoveryScore,
      recoveryLevel: rc.recoveryLevel,
      latestAiDecision: latestAiDecision
        ? {
            recommendedAction: latestAiDecision.recommendedAction,
            confidence: latestAiDecision.confidence,
            reasoning: latestAiDecision.reasoning,
            generatedMessage: latestAiDecision.generatedMessage,
          }
        : null,
      recoveryActions: rc.recoveryActions,
    });
  }

  /**
   * Server-authoritative execution of the selected recovery action.
   * Prevents client-side status manipulation and duplicate executions.
   */
  static async executeAutomationAction(
    userId: string,
    caseId: string
  ): Promise<{ decision: AutomationDecisionResult; actionResult?: any }> {
    // 1. Evaluate rules on the server
    const decision = await this.getAutomationDecision(userId, caseId);

    if (!decision.isEligible) {
      return { decision };
    }

    // 2. Execute selected action safely based on decision type
    if (decision.action === "CREATE_PAYMENT_LINK") {
      const linkResult = await RazorpayPaymentLinkService.createOrGetPaymentLink(
        userId,
        caseId
      );

      // Re-fetch decision to reflect updated link status
      const updatedDecision = await this.getAutomationDecision(userId, caseId);

      return {
        decision: updatedDecision,
        actionResult: {
          type: "PAYMENT_LINK",
          url: linkResult.url,
          id: linkResult.id,
          isExisting: linkResult.isExisting,
        },
      };
    } else if (decision.action === "SEND_REMINDER") {
      // Record SEND_REMINDER RecoveryAction without external SMS/Email integration
      const actionRecord = await prisma.recoveryAction.create({
        data: {
          recoveryCaseId: caseId,
          actionType: RecoveryActionType.EMAIL_REMINDER,
          status: RecoveryActionStatus.EXECUTED,
          executedAt: new Date(),
        },
      });

      if (decision.executionStatus !== "COMPLETED") {
        await prisma.recoveryCase.update({
          where: { id: caseId },
          data: { status: RecoveryCaseStatus.IN_PROGRESS },
        });
      }

      const updatedDecision = await this.getAutomationDecision(userId, caseId);

      return {
        decision: {
          ...updatedDecision,
          executionStatus: "EXECUTED",
          reason: "Reminder action queued and persisted in database.",
        },
        actionResult: {
          type: "SEND_REMINDER",
          actionId: actionRecord.id,
          message: "Reminder queued successfully.",
        },
      };
    } else if (decision.action === "HUMAN_REVIEW") {
      const actionRecord = await prisma.recoveryAction.create({
        data: {
          recoveryCaseId: caseId,
          actionType: RecoveryActionType.MANUAL_CALL,
          status: RecoveryActionStatus.PENDING,
        },
      });

      await prisma.recoveryCase.update({
        where: { id: caseId },
        data: { status: RecoveryCaseStatus.ESCALATED },
      });

      const updatedDecision = await this.getAutomationDecision(userId, caseId);

      return {
        decision: updatedDecision,
        actionResult: {
          type: "HUMAN_REVIEW",
          actionId: actionRecord.id,
          message: "Case marked for human operator review.",
        },
      };
    }

    return { decision };
  }
}

export default RecoveryAutomationService;
