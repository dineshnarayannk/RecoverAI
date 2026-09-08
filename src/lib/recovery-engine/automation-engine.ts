import {
  PaymentStatus,
  RecoveryCaseStatus,
  RecoveryLevel,
  RecommendedAction,
  RecoveryActionType,
  RecoveryActionStatus,
} from "@prisma/client";

export type AutomationAction =
  | "CREATE_PAYMENT_LINK"
  | "SEND_REMINDER"
  | "HUMAN_REVIEW"
  | "NO_ACTION";

export type AutomationExecutionStatus =
  | "NOT_ELIGIBLE"
  | "READY"
  | "PENDING_APPROVAL"
  | "EXECUTED"
  | "COMPLETED";

export interface AutomationDecisionResult {
  caseId: string;
  paymentId: string;
  customerId: string;
  action: AutomationAction;
  score: number;
  level: RecoveryLevel;
  aiRecommendation: RecommendedAction;
  confidence: number; // Normalized 0 - 100 percentage
  requiresHumanApproval: boolean;
  isEligible: boolean;
  reason: string;
  executionStatus: AutomationExecutionStatus;
  existingPaymentLinkId?: string | null;
  existingPaymentLinkUrl?: string | null;
  aiReasoning?: string | null;
  generatedOutreachMessage?: string | null;
}

export interface AutomationEngineInput {
  caseId: string;
  paymentId: string;
  customerId: string;
  paymentStatus: PaymentStatus;
  paymentAmount: number;
  caseStatus: RecoveryCaseStatus;
  recoveryScore: number;
  recoveryLevel: RecoveryLevel;
  latestAiDecision?: {
    recommendedAction: RecommendedAction;
    confidence: number; // 0.0 to 1.0 or 0 to 100
    reasoning: string;
    generatedMessage?: string | null;
  } | null;
  recoveryActions?: Array<{
    id: string;
    actionType: RecoveryActionType;
    status: RecoveryActionStatus;
    paymentLinkId?: string | null;
    paymentLinkUrl?: string | null;
  }>;
}

/**
 * Deterministic Recovery Automation Engine.
 * Evaluates payment state, recovery score, and Gemini AI decision against business safety rules.
 * Guarantees that AI recommendations pass through deterministic safety gating before execution.
 */
export function evaluateAutomationRules(
  input: AutomationEngineInput
): AutomationDecisionResult {
  const {
    caseId,
    paymentId,
    customerId,
    paymentStatus,
    caseStatus,
    recoveryScore,
    recoveryLevel,
    latestAiDecision,
    recoveryActions = [],
  } = input;

  // Normalize AI confidence to 0 - 100 percentage scale
  let rawConfidence = latestAiDecision?.confidence ?? 0.85;
  if (rawConfidence <= 1.0) {
    rawConfidence = rawConfidence * 100;
  }
  const confidence = Math.min(100, Math.max(0, Math.round(rawConfidence)));

  const aiRecommendation = latestAiDecision?.recommendedAction || RecommendedAction.CREATE_PAYMENT_LINK;
  const aiReasoning = latestAiDecision?.reasoning || "Default rule-based evaluation applied.";
  const generatedOutreachMessage = latestAiDecision?.generatedMessage || null;

  // Check existing RecoveryAction records
  const existingLinkAction = recoveryActions.find(
    (a) => a.actionType === RecoveryActionType.PAYMENT_LINK && a.paymentLinkUrl
  );
  const existingCompletedAction = recoveryActions.find(
    (a) => a.status === RecoveryActionStatus.COMPLETED
  );

  // 1. HARD ELIGIBILITY SAFETY CHECKS
  if (paymentStatus === PaymentStatus.SUCCESS || caseStatus === RecoveryCaseStatus.RECOVERED) {
    return {
      caseId,
      paymentId,
      customerId,
      action: "NO_ACTION",
      score: recoveryScore,
      level: recoveryLevel,
      aiRecommendation,
      confidence,
      requiresHumanApproval: false,
      isEligible: false,
      reason: "Payment has already been successfully recovered. No further recovery action required.",
      executionStatus: "COMPLETED",
      existingPaymentLinkId: existingLinkAction?.paymentLinkId,
      existingPaymentLinkUrl: existingLinkAction?.paymentLinkUrl,
      aiReasoning,
      generatedOutreachMessage,
    };
  }

  if (paymentStatus === PaymentStatus.REFUNDED) {
    return {
      caseId,
      paymentId,
      customerId,
      action: "NO_ACTION",
      score: recoveryScore,
      level: recoveryLevel,
      aiRecommendation,
      confidence,
      requiresHumanApproval: false,
      isEligible: false,
      reason: "Payment has been refunded to the customer. Recovery automation disabled.",
      executionStatus: "NOT_ELIGIBLE",
      existingPaymentLinkId: existingLinkAction?.paymentLinkId,
      existingPaymentLinkUrl: existingLinkAction?.paymentLinkUrl,
      aiReasoning,
      generatedOutreachMessage,
    };
  }

  // 2. DETERMINISTIC RULE-BASED GATING (Safety Hierarchy)
  let selectedAction: AutomationAction = "NO_ACTION";
  let requiresHumanApproval = false;
  let executionStatus: AutomationExecutionStatus = "READY";
  let decisionReason = "";

  // Rule A: Low AI Confidence Gating (< 60%)
  if (confidence < 60) {
    selectedAction = "HUMAN_REVIEW";
    requiresHumanApproval = true;
    executionStatus = "PENDING_APPROVAL";
    decisionReason = `AI confidence (${confidence}%) is below the automatic execution threshold (60%). Gated for human review.`;
  }
  // Rule B: HIGH Score Cases (Score >= 70)
  else if (recoveryLevel === RecoveryLevel.HIGH || recoveryScore >= 70) {
    if (aiRecommendation === RecommendedAction.CREATE_PAYMENT_LINK) {
      selectedAction = "CREATE_PAYMENT_LINK";
      requiresHumanApproval = false;
      executionStatus = "READY";
      decisionReason = `High recovery score (${recoveryScore}/100) and strong AI confidence (${confidence}%). Eligible for automated payment link creation.`;
    } else if (aiRecommendation === RecommendedAction.SEND_REMINDER) {
      selectedAction = "SEND_REMINDER";
      requiresHumanApproval = false;
      executionStatus = "READY";
      decisionReason = `High recovery score (${recoveryScore}/100). Recommended sending polite reminder notification.`;
    } else {
      selectedAction = "HUMAN_REVIEW";
      requiresHumanApproval = true;
      executionStatus = "PENDING_APPROVAL";
      decisionReason = `High recovery score (${recoveryScore}/100), but AI recommended manual review.`;
    }
  }
  // Rule C: MEDIUM Score Cases (Score 40 - 69)
  else if (recoveryLevel === RecoveryLevel.MEDIUM || (recoveryScore >= 40 && recoveryScore < 70)) {
    if (aiRecommendation === RecommendedAction.SEND_REMINDER) {
      selectedAction = "SEND_REMINDER";
      requiresHumanApproval = false;
      executionStatus = "READY";
      decisionReason = `Moderate recovery score (${recoveryScore}/100). Recommended sending soft reminder before payment link creation.`;
    } else if (aiRecommendation === RecommendedAction.CREATE_PAYMENT_LINK) {
      selectedAction = "CREATE_PAYMENT_LINK";
      requiresHumanApproval = true;
      executionStatus = "PENDING_APPROVAL";
      decisionReason = `Moderate recovery score (${recoveryScore}/100). Payment link recommended but requires human approval.`;
    } else {
      selectedAction = "HUMAN_REVIEW";
      requiresHumanApproval = true;
      executionStatus = "PENDING_APPROVAL";
      decisionReason = `Moderate recovery score (${recoveryScore}/100). Human review recommended.`;
    }
  }
  // Rule D: LOW Score Cases (Score < 40)
  else {
    if (aiRecommendation === RecommendedAction.CREATE_PAYMENT_LINK || aiRecommendation === RecommendedAction.SEND_REMINDER) {
      selectedAction = "HUMAN_REVIEW";
      requiresHumanApproval = true;
      executionStatus = "PENDING_APPROVAL";
      decisionReason = `Low recovery score (${recoveryScore}/100). Automatic actions paused to prevent customer friction. Human review required.`;
    } else {
      selectedAction = "NO_ACTION";
      requiresHumanApproval = false;
      executionStatus = "NOT_ELIGIBLE";
      decisionReason = `Low recovery score (${recoveryScore}/100) with high risk of churn. No recovery action recommended at this time.`;
    }
  }

  // 3. OVERLAY EXISTING EXECUTED STATE IF ACTIVE LINK OR ACTION EXISTS
  if (existingCompletedAction) {
    executionStatus = "COMPLETED";
  } else if (existingLinkAction && selectedAction === "CREATE_PAYMENT_LINK") {
    executionStatus = "EXECUTED";
    decisionReason = "Active Razorpay payment link already created and ready for checkout.";
  }

  return {
    caseId,
    paymentId,
    customerId,
    action: selectedAction,
    score: recoveryScore,
    level: recoveryLevel,
    aiRecommendation,
    confidence,
    requiresHumanApproval,
    isEligible: true,
    reason: decisionReason,
    executionStatus,
    existingPaymentLinkId: existingLinkAction?.paymentLinkId,
    existingPaymentLinkUrl: existingLinkAction?.paymentLinkUrl,
    aiReasoning,
    generatedOutreachMessage,
  };
}
