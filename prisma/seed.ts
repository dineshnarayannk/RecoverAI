import "dotenv/config";
import {
  PrismaClient,
  PaymentStatus,
  RecoveryLevel,
  RecoveryCaseStatus,
  RecommendedAction,
  RecoveryActionType,
  RecoveryActionStatus,
} from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import type { PoolConfig } from "mariadb";

function createAdapter() {
  let connectionUrl = process.env.DATABASE_URL || "";
  if (connectionUrl.startsWith("mysql://")) {
    connectionUrl = connectionUrl.replace("mysql://", "mariadb://");
  }

  try {
    const parsed = new URL(connectionUrl);
    const poolConfig: PoolConfig = {
      host: parsed.hostname,
      port: parseInt(parsed.port || "4000"),
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      database: parsed.pathname.replace("/", ""),
      ssl: {
        rejectUnauthorized: true,
      },
      connectionLimit: 10,
    };
    return new PrismaMariaDb(poolConfig as any);
  } catch {
    return new PrismaMariaDb(connectionUrl);
  }
}

const adapter = createAdapter();
const prisma = new PrismaClient({ adapter });

import bcrypt from "bcryptjs";

async function main() {
  console.log("🌱 Starting RecoverAI database seed...");

  // Securely hash demo password for local development
  const demoPasswordHash = await bcrypt.hash("DemoPassword123!", 12);

  // 1. Create or upsert Demo Business User
  const demoUser = await prisma.user.upsert({
    where: { email: "finance@acmesaas.com" },
    update: {
      name: "Acme SaaS Technologies",
      passwordHash: demoPasswordHash,
    },
    create: {
      name: "Acme SaaS Technologies",
      email: "finance@acmesaas.com",
      passwordHash: demoPasswordHash,
    },
  });

  console.log(`👤 Demo User: ${demoUser.name} (${demoUser.id})`);

  // Clean previous demo data for idempotent re-runs
  await prisma.customer.deleteMany({
    where: { userId: demoUser.id },
  });

  // --------------------------------------------------------------------------
  // CUSTOMER 1 — High Recovery Opportunity
  // --------------------------------------------------------------------------
  const customerHigh = await prisma.customer.create({
    data: {
      userId: demoUser.id,
      name: "Sarah Jenkins (Apex Dynamics)",
      email: "sarah@apexdynamics.io",
      phone: "+1-555-0192",
      payments: {
        create: [
          // Historical successful payments
          {
            amount: 24999.0,
            currency: "INR",
            status: PaymentStatus.SUCCESS,
            paymentMethod: "card_visa",
            externalPaymentId: "pay_demo_hist_001",
            createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
          },
          {
            amount: 24999.0,
            currency: "INR",
            status: PaymentStatus.SUCCESS,
            paymentMethod: "card_visa",
            externalPaymentId: "pay_demo_hist_002",
            createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          },
          // Current Failed Payment
          {
            amount: 24999.0,
            currency: "INR",
            status: PaymentStatus.FAILED,
            paymentMethod: "card_visa",
            failureReason: "insufficient_funds_temporary",
            externalPaymentId: "pay_demo_fail_001",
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

  console.log(`✅ Customer 1 (High Opportunity) created: ${customerHigh.name}`);

  // --------------------------------------------------------------------------
  // CUSTOMER 2 — Medium Recovery Opportunity
  // --------------------------------------------------------------------------
  const customerMedium = await prisma.customer.create({
    data: {
      userId: demoUser.id,
      name: "Marcus Chen (CloudSphere Solutions)",
      email: "marcus@cloudsphere.net",
      phone: "+1-555-0143",
      payments: {
        create: [
          // Historical payments
          {
            amount: 15500.0,
            currency: "INR",
            status: PaymentStatus.SUCCESS,
            paymentMethod: "card_mastercard",
            externalPaymentId: "pay_demo_hist_003",
            createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
          },
          // Current Failed Payment
          {
            amount: 15500.0,
            currency: "INR",
            status: PaymentStatus.FAILED,
            paymentMethod: "card_mastercard",
            failureReason: "card_expired",
            externalPaymentId: "pay_demo_fail_002",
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

  console.log(`✅ Customer 2 (Medium Opportunity) created: ${customerMedium.name}`);

  // --------------------------------------------------------------------------
  // CUSTOMER 3 — Low Recovery Opportunity
  // --------------------------------------------------------------------------
  const customerLow = await prisma.customer.create({
    data: {
      userId: demoUser.id,
      name: "Elena Rostova (Nexus Retail)",
      email: "elena@nexusretail.com",
      phone: "+1-555-0188",
      payments: {
        create: [
          // Past failed payment
          {
            amount: 49000.0,
            currency: "INR",
            status: PaymentStatus.FAILED,
            paymentMethod: "card_visa",
            failureReason: "recurring_charge_disabled",
            externalPaymentId: "pay_demo_hist_004",
            createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          },
          // Current Failed Payment
          {
            amount: 49000.0,
            currency: "INR",
            status: PaymentStatus.FAILED,
            paymentMethod: "card_visa",
            failureReason: "do_not_honor_fraud_flag",
            externalPaymentId: "pay_demo_fail_003",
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

  console.log(`✅ Customer 3 (Low Opportunity) created: ${customerLow.name}`);
  console.log("✨ RecoverAI demo seed finished successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Error running seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
