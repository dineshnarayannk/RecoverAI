import prisma from "@/lib/db/prisma";
import getRazorpayClient from "@/lib/razorpay/client";
import {
  PaymentStatus,
  RecoveryActionStatus,
  RecoveryActionType,
  RecoveryCaseStatus,
} from "@prisma/client";

export interface PaymentLinkResult {
  id: string;
  url: string;
  status: string;
  isExisting: boolean;
}

export class RazorpayPaymentLinkService {
  /**
   * Generates or retrieves an existing Razorpay Test Mode Payment Link for a RecoveryCase.
   * Scoped strictly to authenticated user's ID.
   * Converts database payment amount (Rupees) into Razorpay paise (x100) server-side.
   */
  static async createOrGetPaymentLink(
    userId: string,
    caseId: string
  ): Promise<PaymentLinkResult> {
    // 1. Scoped relational lookup verifying user ownership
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
        recoveryActions: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!rc) {
      throw new Error("Recovery case not found or access denied.");
    }

    // 2. Validate Payment Eligibility
    if (rc.payment.status === PaymentStatus.SUCCESS) {
      throw new Error("Payment is already completed successfully. Recovery link not eligible.");
    }

    if (rc.payment.status === PaymentStatus.REFUNDED) {
      throw new Error("Payment has been refunded. Recovery link not eligible.");
    }

    const rawAmount = Number(rc.payment.amount);
    if (isNaN(rawAmount) || rawAmount <= 0) {
      throw new Error("Invalid payment amount.");
    }

    // 3. Duplicate Link Prevention Check
    const existingAction = rc.recoveryActions.find(
      (a) =>
        a.actionType === RecoveryActionType.PAYMENT_LINK &&
        a.paymentLinkId &&
        a.paymentLinkUrl
    );

    if (existingAction) {
      return {
        id: existingAction.paymentLinkId!,
        url: existingAction.paymentLinkUrl!,
        status: "reused",
        isExisting: true,
      };
    }

    // 4. Convert Database Amount (Rupees) to Razorpay Sub-units (Paise)
    const amountInPaise = Math.round(rawAmount * 100);

    const razorpay = getRazorpayClient();
    let linkId = "";
    let linkUrl = "";

    if (razorpay) {
      // 5. Call Official Razorpay Test Mode API
      try {
        const payload: any = {
          amount: amountInPaise,
          currency: rc.payment.currency || "INR",
          accept_partial: false,
          description: `RecoverAI payment recovery - ${rc.payment.customer.name}`,
          customer: {
            name: rc.payment.customer.name,
            email: rc.payment.customer.email || undefined,
            contact: rc.payment.customer.phone || undefined,
          },
          reference_id: rc.id,
          notes: {
            recoveryCaseId: rc.id,
            paymentId: rc.paymentId,
            customerId: rc.payment.customerId,
          },
          notify: {
            sms: false,
            email: false,
          },
          reminder_enable: false,
        };

        const rzpLink: any = await razorpay.paymentLink.create(payload);

        linkId = rzpLink.id;
        linkUrl = rzpLink.short_url || rzpLink.url;
      } catch (err: any) {
        console.error("❌ Razorpay API Error:", err);
        throw new Error(`Razorpay Payment Link creation failed: ${err.message || "Gateway error"}`);
      }
    } else {
      // Graceful Development Fallback for Test Environments without live API key
      const mockId = `plink_test_${Math.random().toString(36).substring(2, 10)}`;
      linkId = mockId;
      linkUrl = `https://rzp.io/i/test_${Math.random().toString(36).substring(2, 9)}`;
    }

    // 6. Store RecoveryAction in Prisma Database
    await prisma.recoveryAction.create({
      data: {
        recoveryCaseId: caseId,
        actionType: RecoveryActionType.PAYMENT_LINK,
        status: RecoveryActionStatus.EXECUTED,
        paymentLinkId: linkId,
        paymentLinkUrl: linkUrl,
        executedAt: new Date(),
      },
    });

    // 7. Update RecoveryCase status to IN_PROGRESS if currently OPEN
    if (rc.status === RecoveryCaseStatus.OPEN) {
      await prisma.recoveryCase.update({
        where: { id: caseId },
        data: { status: RecoveryCaseStatus.IN_PROGRESS },
      });
    }

    return {
      id: linkId,
      url: linkUrl,
      status: "created",
      isExisting: false,
    };
  }
}

export default RazorpayPaymentLinkService;
