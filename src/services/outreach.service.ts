import prisma from "@/lib/db/prisma";
import {
  evaluateOutreachRules,
  OutreachChannel,
  OutreachMessageType,
} from "@/lib/recovery-engine/outreach-engine";
import { generateOutreachMessage } from "@/lib/ai/outreach-message-generator";
import { MockOutreachProvider } from "@/lib/outreach/providers/mock-outreach-provider";
import {
  PaymentStatus,
  RecoveryActionStatus,
  RecoveryActionType,
  RecoveryCaseStatus,
} from "@prisma/client";

export interface OutreachPreviewData {
  caseId: string;
  paymentId: string;
  customerName: string;
  customerEmail: string | null;
  customerPhone: string | null;
  paymentAmount: number;
  currency: string;
  isAppropriate: boolean;
  recommendedChannel: OutreachChannel;
  messageType: OutreachMessageType;
  recipient: string | null;
  requiresHumanApproval: boolean;
  reason: string;
  subject: string;
  body: string;
  hasPaymentLink: boolean;
  paymentLinkUrl: string | null;
  simulated: boolean;
  existingActionId?: string | null;
  alreadySent?: boolean;
}

export class OutreachService {
  /**
   * Generates a server-validated outreach preview for a specified RecoveryCase.
   * Scoped strictly to authenticated user's records.
   */
  static async getOutreachPreview(
    userId: string,
    caseId: string
  ): Promise<OutreachPreviewData> {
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

    const customer = rc.payment.customer;
    const paymentAmount = Number(rc.payment.amount);
    const currency = rc.payment.currency;

    // Locate active payment link from RecoveryActions if present
    const activeLinkAction = rc.recoveryActions.find(
      (a) => a.actionType === RecoveryActionType.PAYMENT_LINK && a.paymentLinkUrl
    );
    const paymentLinkUrl = activeLinkAction?.paymentLinkUrl || null;

    // Check if outreach was already dispatched for this case
    const existingOutreachAction = rc.recoveryActions.find(
      (a) =>
        (a.actionType === RecoveryActionType.EMAIL_REMINDER ||
          a.actionType === RecoveryActionType.SMS_REMINDER) &&
        a.status === RecoveryActionStatus.EXECUTED
    );

    const latestAi = rc.aiDecisions[0] || null;

    // Evaluate rules
    const decision = evaluateOutreachRules({
      caseId: rc.id,
      customer: {
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
      },
      paymentStatus: rc.payment.status,
      caseStatus: rc.status,
      recoveryScore: rc.recoveryScore,
      recoveryLevel: rc.recoveryLevel,
      aiRecommendation: latestAi?.recommendedAction,
      aiConfidence: latestAi?.confidence,
      hasActivePaymentLink: Boolean(paymentLinkUrl),
    });

    // Generate AI personalized outreach message
    const messageRes = await generateOutreachMessage({
      customerName: customer.name,
      paymentAmount,
      currency,
      failureReason: rc.payment.failureReason,
      paymentLinkUrl,
      channel: decision.recommendedChannel,
      messageType: decision.messageType,
    });

    return {
      caseId: rc.id,
      paymentId: rc.paymentId,
      customerName: customer.name,
      customerEmail: customer.email,
      customerPhone: customer.phone,
      paymentAmount,
      currency,
      isAppropriate: decision.isAppropriate,
      recommendedChannel: decision.recommendedChannel,
      messageType: decision.messageType,
      recipient: decision.recipient,
      requiresHumanApproval: decision.requiresHumanApproval,
      reason: decision.reason,
      subject: messageRes.subject,
      body: messageRes.body,
      hasPaymentLink: Boolean(paymentLinkUrl),
      paymentLinkUrl,
      simulated: true,
      existingActionId: existingOutreachAction?.id || null,
      alreadySent: Boolean(existingOutreachAction),
    };
  }

  /**
   * Executes simulated customer outreach delivery via MockOutreachProvider.
   * Re-evaluates safety on the server and persists RecoveryAction in Prisma.
   */
  static async sendOutreachMessage(
    userId: string,
    caseId: string,
    customMessageBody?: string
  ) {
    const preview = await this.getOutreachPreview(userId, caseId);

    if (!preview.isAppropriate) {
      throw new Error(`Outreach ineligible: ${preview.reason}`);
    }

    if (!preview.recipient && preview.recommendedChannel !== "HUMAN_REVIEW") {
      throw new Error("Customer lacks valid contact information for selected channel.");
    }

    // Idempotency: Prevent duplicate outreach if already sent
    if (preview.alreadySent) {
      return {
        success: true,
        alreadySent: true,
        message: "Outreach message was already dispatched for this recovery case.",
        preview,
      };
    }

    const provider = new MockOutreachProvider();
    const finalBody = customMessageBody || preview.body;

    const dispatchResult = await provider.send({
      channel: preview.recommendedChannel,
      recipient: preview.recipient || preview.customerName,
      subject: preview.subject,
      message: finalBody,
      metadata: {
        caseId,
        paymentId: preview.paymentId,
      },
    });

    const actionType =
      preview.recommendedChannel === "SMS"
        ? RecoveryActionType.SMS_REMINDER
        : preview.recommendedChannel === "EMAIL"
        ? RecoveryActionType.EMAIL_REMINDER
        : RecoveryActionType.MANUAL_CALL;

    // Persist RecoveryAction record in database
    const now = new Date();
    const actionRecord = await prisma.recoveryAction.create({
      data: {
        recoveryCaseId: caseId,
        actionType,
        status: RecoveryActionStatus.EXECUTED,
        executedAt: now,
        completedAt: now,
      },
    });

    // Transition RecoveryCase status to IN_PROGRESS if OPEN
    await prisma.recoveryCase.updateMany({
      where: {
        id: caseId,
        status: RecoveryCaseStatus.OPEN,
      },
      data: {
        status: RecoveryCaseStatus.IN_PROGRESS,
      },
    });

    return {
      success: true,
      alreadySent: false,
      dispatchResult,
      actionId: actionRecord.id,
      preview: {
        ...preview,
        body: finalBody,
        alreadySent: true,
      },
    };
  }
}

export default OutreachService;
