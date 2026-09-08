import prisma from "@/lib/db/prisma";
import {
  PaymentStatus,
  RecoveryLevel,
  RecoveryCaseStatus,
  RecommendedAction,
  RecoveryActionType,
  RecoveryActionStatus,
} from "@prisma/client";

/**
 * Seed initial sample demo customers, payments, and recovery cases
 * for a newly registered user account.
 */
export async function seedUserDemoData(userId: string) {
  const existingCount = await prisma.customer.count({
    where: { userId },
  });

  if (existingCount > 0) {
    return; // Already has data
  }

  // CUSTOMER 1 — High Opportunity
  await prisma.customer.create({
    data: {
      userId,
      name: "Sarah Jenkins (Apex Dynamics)",
      email: "sarah@apexdynamics.io",
      phone: "+1-555-0192",
      payments: {
        create: [
          {
            amount: 24999.0,
            currency: "INR",
            status: PaymentStatus.SUCCESS,
            paymentMethod: "card_visa",
            externalPaymentId: `pay_${userId.slice(-6)}_hist_001`,
            createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
          },
          {
            amount: 24999.0,
            currency: "INR",
            status: PaymentStatus.FAILED,
            paymentMethod: "card_visa",
            failureReason: "insufficient_funds_temporary",
            externalPaymentId: `pay_${userId.slice(-6)}_fail_001`,
            recoveryCase: {
              create: {
                recoveryScore: 92,
                recoveryLevel: RecoveryLevel.HIGH,
                status: RecoveryCaseStatus.OPEN,
                recommendedAction: RecommendedAction.CREATE_PAYMENT_LINK,
                aiDecisions: {
                  create: [
                    {
                      recommendedAction: RecommendedAction.CREATE_PAYMENT_LINK,
                      recommendedTiming: "Immediate (within 2 hours)",
                      confidence: 0.94,
                      reasoning:
                        "Customer has 100% on-time renewal record over past 6 months. Temporary decline code indicates short-term liquidity issue. Instant Razorpay link recommended for 85%+ recovery probability.",
                      generatedMessage:
                        "Hi Sarah, we noticed an issue renewing your Apex Dynamics subscription. Please use this secure link to complete the payment: {{payment_link}}",
                    },
                  ],
                },
                recoveryActions: {
                  create: [
                    {
                      actionType: RecoveryActionType.PAYMENT_LINK,
                      status: RecoveryActionStatus.PENDING,
                    },
                  ],
                },
              },
            },
          },
        ],
      },
    },
  });

  // CUSTOMER 2 — Medium Opportunity
  await prisma.customer.create({
    data: {
      userId,
      name: "Marcus Chen (CloudSphere Solutions)",
      email: "marcus@cloudsphere.net",
      phone: "+1-555-0143",
      payments: {
        create: [
          {
            amount: 15500.0,
            currency: "INR",
            status: PaymentStatus.SUCCESS,
            paymentMethod: "card_mastercard",
            externalPaymentId: `pay_${userId.slice(-6)}_hist_002`,
            createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
          },
          {
            amount: 15500.0,
            currency: "INR",
            status: PaymentStatus.FAILED,
            paymentMethod: "card_mastercard",
            failureReason: "card_expired",
            externalPaymentId: `pay_${userId.slice(-6)}_fail_002`,
            recoveryCase: {
              create: {
                recoveryScore: 68,
                recoveryLevel: RecoveryLevel.MEDIUM,
                status: RecoveryCaseStatus.OPEN,
                recommendedAction: RecommendedAction.SEND_REMINDER,
                aiDecisions: {
                  create: [
                    {
                      recommendedAction: RecommendedAction.SEND_REMINDER,
                      recommendedTiming: "Next business day 10:00 AM",
                      confidence: 0.76,
                      reasoning:
                        "Subscription failed due to card expiration. Customer active on platform. Multi-channel reminder email and notification advised.",
                      generatedMessage:
                        "Hello Marcus, your payment card on file for CloudSphere has expired. Please update your payment method to maintain uninterrupted service.",
                    },
                  ],
                },
                recoveryActions: {
                  create: [
                    {
                      actionType: RecoveryActionType.EMAIL_REMINDER,
                      status: RecoveryActionStatus.PENDING,
                    },
                  ],
                },
              },
            },
          },
        ],
      },
    },
  });

  // CUSTOMER 3 — Low Opportunity
  await prisma.customer.create({
    data: {
      userId,
      name: "Elena Rostova (Nexus Retail)",
      email: "elena@nexusretail.com",
      phone: "+1-555-0188",
      payments: {
        create: [
          {
            amount: 49000.0,
            currency: "INR",
            status: PaymentStatus.FAILED,
            paymentMethod: "card_visa",
            failureReason: "do_not_honor_fraud_flag",
            externalPaymentId: `pay_${userId.slice(-6)}_fail_003`,
            recoveryCase: {
              create: {
                recoveryScore: 28,
                recoveryLevel: RecoveryLevel.LOW,
                status: RecoveryCaseStatus.ESCALATED,
                recommendedAction: RecommendedAction.HUMAN_REVIEW,
                aiDecisions: {
                  create: [
                    {
                      recommendedAction: RecommendedAction.HUMAN_REVIEW,
                      recommendedTiming: "Manual account executive review",
                      confidence: 0.88,
                      reasoning:
                        "Multiple consecutive transaction failures with bank decline code 'do_not_honor'. Autonomous retries paused to protect merchant trust score.",
                      generatedMessage:
                        "Case flagged for finance team review before further outreach.",
                    },
                  ],
                },
                recoveryActions: {
                  create: [
                    {
                      actionType: RecoveryActionType.MANUAL_CALL,
                      status: RecoveryActionStatus.PENDING,
                    },
                  ],
                },
              },
            },
          },
        ],
      },
    },
  });
}
