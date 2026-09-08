import { PaymentStatus, RecoveryCaseStatus, RecoveryLevel, RecommendedAction } from "@prisma/client";

export type OutreachChannel = "EMAIL" | "SMS" | "HUMAN_REVIEW";
export type OutreachMessageType =
  | "PAYMENT_REMINDER"
  | "PAYMENT_LINK"
  | "FINAL_REMINDER"
  | "HUMAN_REVIEW";

export interface OutreachDecisionInput {
  caseId: string;
  customer: {
    name: string;
    email: string | null;
    phone: string | null;
  };
  paymentStatus: PaymentStatus;
  caseStatus: RecoveryCaseStatus;
  recoveryScore: number;
  recoveryLevel: RecoveryLevel;
  aiRecommendation?: RecommendedAction | null;
  aiConfidence?: number | null; // 0.0 - 1.0 or 0 - 100
  hasActivePaymentLink?: boolean;
}

export interface OutreachDecisionResult {
  isAppropriate: boolean;
  recommendedChannel: OutreachChannel;
  messageType: OutreachMessageType;
  recipient: string | null;
  requiresHumanApproval: boolean;
  reason: string;
}

/**
 * Deterministic Outreach Decision Engine.
 * Evaluates customer contact info, recovery score, payment state, and AI recommendations
 * to choose the optimal communication channel and message type.
 */
export function evaluateOutreachRules(
  input: OutreachDecisionInput
): OutreachDecisionResult {
  const {
    customer,
    paymentStatus,
    caseStatus,
    recoveryScore,
    aiRecommendation,
    aiConfidence = 85,
    hasActivePaymentLink = false,
  } = input;

  // Normalize confidence percentage (0 - 100)
  let confidencePercent = aiConfidence ?? 85;
  if (confidencePercent <= 1.0) {
    confidencePercent = confidencePercent * 100;
  }

  // 1. HARD SAFETY ELIGIBILITY CHECKS
  if (paymentStatus === PaymentStatus.SUCCESS || caseStatus === RecoveryCaseStatus.RECOVERED) {
    return {
      isAppropriate: false,
      recommendedChannel: "HUMAN_REVIEW",
      messageType: "HUMAN_REVIEW",
      recipient: customer.email || customer.phone || null,
      requiresHumanApproval: false,
      reason: "Payment is already recovered successfully. Outreach disabled.",
    };
  }

  if (paymentStatus === PaymentStatus.REFUNDED) {
    return {
      isAppropriate: false,
      recommendedChannel: "HUMAN_REVIEW",
      messageType: "HUMAN_REVIEW",
      recipient: customer.email || customer.phone || null,
      requiresHumanApproval: false,
      reason: "Payment has been refunded to customer. Outreach disabled.",
    };
  }

  // 2. CHECK CUSTOMER CONTACT CAPABILITY
  const hasEmail = Boolean(customer.email && customer.email.trim().length > 3);
  const hasPhone = Boolean(customer.phone && customer.phone.trim().length > 5);

  if (!hasEmail && !hasPhone) {
    return {
      isAppropriate: true,
      recommendedChannel: "HUMAN_REVIEW",
      messageType: "HUMAN_REVIEW",
      recipient: null,
      requiresHumanApproval: true,
      reason: "Customer has no valid email or phone on record. Human review required for manual outreach.",
    };
  }

  // 3. CHANNEL SELECTION LOGIC
  let recommendedChannel: OutreachChannel = "HUMAN_REVIEW";
  let recipient: string | null = null;
  let requiresHumanApproval = false;

  // Gating A: Low AI confidence or low recovery score requires human review
  if (confidencePercent < 60 || recoveryScore < 40 || aiRecommendation === RecommendedAction.HUMAN_REVIEW) {
    recommendedChannel = "HUMAN_REVIEW";
    recipient = customer.email || customer.phone || null;
    requiresHumanApproval = true;
  }
  // Rule B: Prefer EMAIL if available
  else if (hasEmail) {
    recommendedChannel = "EMAIL";
    recipient = customer.email;
    requiresHumanApproval = recoveryScore < 70; // High score = auto-ready, Medium = human approval option
  }
  // Rule C: Fallback to SMS if phone available
  else if (hasPhone) {
    recommendedChannel = "SMS";
    recipient = customer.phone;
    requiresHumanApproval = recoveryScore < 70;
  }

  // 4. MESSAGE TYPE SELECTION LOGIC
  let messageType: OutreachMessageType = "PAYMENT_REMINDER";

  if (recommendedChannel === "HUMAN_REVIEW") {
    messageType = "HUMAN_REVIEW";
  } else if (hasActivePaymentLink) {
    messageType = "PAYMENT_LINK";
  } else if (aiRecommendation === RecommendedAction.SEND_REMINDER || recoveryScore >= 40) {
    messageType = "PAYMENT_REMINDER";
  } else {
    messageType = "HUMAN_REVIEW";
  }

  const reason =
    recommendedChannel === "HUMAN_REVIEW"
      ? `Outreach gated for human operator review (Score: ${recoveryScore}/100, AI Confidence: ${Math.round(confidencePercent)}%).`
      : `Recommended ${recommendedChannel} outreach via ${messageType} for ${customer.name}.`;

  return {
    isAppropriate: true,
    recommendedChannel,
    messageType,
    recipient,
    requiresHumanApproval,
    reason,
  };
}
