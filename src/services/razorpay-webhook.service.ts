import crypto from "crypto";
import prisma from "@/lib/db/prisma";
import {
  PaymentStatus,
  RecoveryActionStatus,
  RecoveryActionType,
  RecoveryCaseStatus,
} from "@prisma/client";

export interface ProcessWebhookResult {
  success: boolean;
  message: string;
  code?: number;
}

export class RazorpayWebhookService {
  /**
   * Verifies the Razorpay webhook signature using HMAC SHA256 against the raw request body.
   * Prevents timing attacks using crypto.timingSafeEqual.
   */
  static verifySignature(rawBody: string, signature: string | null): boolean {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!webhookSecret) {
      console.error("❌ RAZORPAY_WEBHOOK_SECRET environment variable is missing.");
      return false;
    }

    if (!signature) {
      console.error("❌ Missing x-razorpay-signature header in webhook request.");
      return false;
    }

    try {
      const expectedSignature = crypto
        .createHmac("sha256", webhookSecret)
        .update(rawBody)
        .digest("hex");

      const expectedBuffer = Buffer.from(expectedSignature, "utf-8");
      const signatureBuffer = Buffer.from(signature, "utf-8");

      if (expectedBuffer.length !== signatureBuffer.length) {
        return false;
      }

      return crypto.timingSafeEqual(expectedBuffer, signatureBuffer);
    } catch (err) {
      console.error("❌ Error during signature verification:", err);
      return false;
    }
  }

  /**
   * Processes a verified Razorpay webhook event idempotently and atomically updates database records.
   */
  static async processEvent(
    payload: any,
    rawEventIdHeader?: string | null
  ): Promise<ProcessWebhookResult> {
    const eventType: string = payload.event || "unknown";
    const externalEventId: string =
      payload.event_id ||
      payload.id ||
      rawEventIdHeader ||
      `rzp_evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    console.log(`🔔 Razorpay webhook received: ${eventType} (Event ID: ${externalEventId})`);

    // 1. Idempotency Check
    const existingEvent = await prisma.webhookEvent.findUnique({
      where: { externalEventId },
    });

    if (existingEvent && existingEvent.processed) {
      console.log(`ℹ️ Razorpay webhook event ${externalEventId} already processed (idempotent skip).`);
      return {
        success: true,
        message: "Webhook event already processed.",
      };
    }

    // 2. Event Type Filter
    const supportedEvents = ["payment.captured", "payment_link.paid", "payment.authorized", "order.paid"];
    if (!supportedEvents.includes(eventType)) {
      console.log(`ℹ️ Razorpay event '${eventType}' is not an active recovery event. Acknowledged cleanly.`);
      
      // Save webhook event as processed so we don't re-log unsupported events
      await prisma.webhookEvent.upsert({
        where: { externalEventId },
        create: {
          externalEventId,
          eventType,
          processed: true,
        },
        update: {
          processed: true,
        },
      });

      return {
        success: true,
        message: `Event '${eventType}' acknowledged cleanly.`,
      };
    }

    // 3. Extract Payment & Payment Link Details from Payload
    const paymentEntity =
      payload.payload?.payment?.entity ||
      payload.payment?.entity ||
      payload.payload?.payment_link?.entity ||
      payload.payment_link?.entity;

    const paymentLinkEntity =
      payload.payload?.payment_link?.entity ||
      payload.payment_link?.entity;

    const paymentLinkId: string | null =
      paymentEntity?.payment_link_id ||
      paymentLinkEntity?.id ||
      null;

    const razorpayPaymentId: string =
      paymentEntity?.id ||
      `pay_${Math.random().toString(36).substring(2, 10)}`;

    const notes = paymentEntity?.notes || paymentLinkEntity?.notes || {};
    const paymentMethod: string = paymentEntity?.method || "razorpay_checkout";

    console.log(`💳 Processing ${eventType}: Razorpay Payment ID=${razorpayPaymentId}, Link ID=${paymentLinkId || "N/A"}`);

    // 4. Map Payment back to RecoverAI RecoveryCase
    let targetCaseId: string | null = null;
    let targetPaymentId: string | null = null;

    // Strategy A: Find RecoveryAction with matching paymentLinkId
    if (paymentLinkId) {
      const actionMatch = await prisma.recoveryAction.findFirst({
        where: {
          actionType: RecoveryActionType.PAYMENT_LINK,
          paymentLinkId,
        },
        include: {
          recoveryCase: true,
        },
      });

      if (actionMatch) {
        targetCaseId = actionMatch.recoveryCaseId;
        targetPaymentId = actionMatch.recoveryCase.paymentId;
      }
    }

    // Strategy B: Fallback to notes.recoveryCaseId
    if (!targetCaseId && notes.recoveryCaseId) {
      const caseMatch = await prisma.recoveryCase.findUnique({
        where: { id: notes.recoveryCaseId },
      });

      if (caseMatch) {
        targetCaseId = caseMatch.id;
        targetPaymentId = caseMatch.paymentId;
      }
    }

    // Strategy C: Fallback to notes.paymentId
    if (!targetCaseId && notes.paymentId) {
      const paymentMatch = await prisma.payment.findUnique({
        where: { id: notes.paymentId },
        include: { recoveryCase: true },
      });

      if (paymentMatch) {
        targetPaymentId = paymentMatch.id;
        targetCaseId = paymentMatch.recoveryCase?.id || null;
      }
    }

    if (!targetCaseId || !targetPaymentId) {
      console.warn(`⚠️ Razorpay webhook payment could not be mapped to any RecoverAI case (Payment ID: ${razorpayPaymentId})`);

      await prisma.webhookEvent.upsert({
        where: { externalEventId },
        create: {
          externalEventId,
          eventType,
          processed: false,
        },
        update: {
          processed: false,
        },
      });

      return {
        success: false,
        message: "Payment could not be mapped to a RecoverAI recovery case.",
        code: 404,
      };
    }

    // 5. Execute Atomic Database Transaction
    try {
      const now = new Date();

      await prisma.$transaction(async (tx) => {
        // A. Update Payment record to SUCCESS
        await tx.payment.update({
          where: { id: targetPaymentId! },
          data: {
            status: PaymentStatus.SUCCESS,
            externalPaymentId: razorpayPaymentId,
            paymentMethod: paymentMethod,
          },
        });

        // B. Update RecoveryCase record to RECOVERED
        await tx.recoveryCase.update({
          where: { id: targetCaseId! },
          data: {
            status: RecoveryCaseStatus.RECOVERED,
          },
        });

        // C. Update existing RecoveryAction or create completed action
        const existingAction = await tx.recoveryAction.findFirst({
          where: {
            recoveryCaseId: targetCaseId!,
            actionType: RecoveryActionType.PAYMENT_LINK,
          },
        });

        if (existingAction) {
          await tx.recoveryAction.update({
            where: { id: existingAction.id },
            data: {
              status: RecoveryActionStatus.COMPLETED,
              completedAt: now,
            },
          });
        } else {
          await tx.recoveryAction.create({
            data: {
              recoveryCaseId: targetCaseId!,
              actionType: RecoveryActionType.PAYMENT_LINK,
              status: RecoveryActionStatus.COMPLETED,
              paymentLinkId: paymentLinkId,
              executedAt: now,
              completedAt: now,
            },
          });
        }

        // D. Log WebhookEvent as processed
        await tx.webhookEvent.upsert({
          where: { externalEventId },
          create: {
            externalEventId,
            eventType,
            processed: true,
          },
          update: {
            processed: true,
          },
        });
      });

      console.log(`✅ Recovery payment successful! Case ${targetCaseId} updated to RECOVERED, Payment ${targetPaymentId} updated to SUCCESS.`);

      return {
        success: true,
        message: `Recovery case ${targetCaseId} successfully updated to RECOVERED.`,
      };
    } catch (err: any) {
      console.error("❌ Failed to process recovery webhook transaction:", err);
      return {
        success: false,
        message: `Database error during webhook processing: ${err.message}`,
        code: 500,
      };
    }
  }
}

export default RazorpayWebhookService;
