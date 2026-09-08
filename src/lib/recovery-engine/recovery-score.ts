import { Payment, PaymentStatus, RecoveryCaseStatus } from "@prisma/client";
import { ScoreBreakdown, ScoreFactor } from "@/types/recovery";
import { clamp, getRecoveryLevel, getRecommendedAction } from "./recovery-rules";
import {
  evalHistoricalSuccessRate,
  evalSuccessfulHistoryVolume,
  evalPaymentConsistency,
  evalFailureHistory,
  evalRecentActivity,
  evalFirstFailureSignal,
  evalUnresolvedCases,
  evalPaymentAmountRatio,
} from "./recovery-factors";

export interface CalculateScoreInput {
  currentPayment: {
    id: string;
    amount: number;
    currency: string;
    status: PaymentStatus;
    createdAt: Date;
    failureReason?: string | null;
  };
  customerPastPayments: Payment[];
  activeRecoveryCasesCount: number;
}

/**
 * Deterministic Explainable Recovery Scoring Engine.
 * Calculates score (0-100), level (HIGH, MEDIUM, LOW), recommended action,
 * and individual factor breakdown with natural language explanations.
 */
export function calculateRecoveryScore(
  input: CalculateScoreInput
): ScoreBreakdown {
  const { currentPayment, customerPastPayments, activeRecoveryCasesCount } = input;

  // Filter out the current payment from historical evaluation if present
  const pastPayments = customerPastPayments.filter(
    (p) => p.id !== currentPayment.id
  );

  // Evaluate all 8 factors
  const factors: ScoreFactor[] = [
    evalHistoricalSuccessRate(pastPayments),
    evalSuccessfulHistoryVolume(pastPayments),
    evalPaymentConsistency(pastPayments),
    evalFailureHistory(pastPayments),
    evalRecentActivity(pastPayments, currentPayment.createdAt),
    evalFirstFailureSignal(pastPayments),
    evalUnresolvedCases(activeRecoveryCasesCount),
    evalPaymentAmountRatio(currentPayment.amount, pastPayments),
  ];

  // Base starting score + sum of factor impacts
  const BASE_SCORE = 20;
  const rawSum = factors.reduce((sum, f) => sum + f.impact, BASE_SCORE);

  // Safely clamp score between 0 and 100
  const finalScore = clamp(rawSum, 0, 100);

  // Determine recovery level & recommended action
  const level = getRecoveryLevel(finalScore);
  const recommendedAction = getRecommendedAction(finalScore, level);

  return {
    value: finalScore,
    level,
    recommendedAction,
    factors,
  };
}

export default calculateRecoveryScore;
