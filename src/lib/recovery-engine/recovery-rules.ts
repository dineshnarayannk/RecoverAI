import { RecoveryLevel, RecommendedAction } from "@prisma/client";

/**
 * Safely clamps a numeric value between min and max bounds.
 * Prevents negative scores, NaN, Infinity, or values exceeding 100.
 */
export function clamp(value: number, min: number = 0, max: number = 100): number {
  if (Number.isNaN(value) || !Number.isFinite(value)) {
    return 50; // Neutral fallback for invalid numeric inputs
  }
  return Math.max(min, Math.min(max, Math.round(value)));
}

/**
 * Maps a numeric score (0-100) to a RecoveryLevel enum.
 * HIGH: 70 - 100
 * MEDIUM: 40 - 69
 * LOW: 0 - 39
 */
export function getRecoveryLevel(score: number): RecoveryLevel {
  const safeScore = clamp(score);
  if (safeScore >= 70) {
    return RecoveryLevel.HIGH;
  }
  if (safeScore >= 40) {
    return RecoveryLevel.MEDIUM;
  }
  return RecoveryLevel.LOW;
}

/**
 * Determines rule-based preliminary recommended action derived from recovery score and level.
 */
export function getRecommendedAction(
  score: number,
  level: RecoveryLevel
): RecommendedAction {
  switch (level) {
    case RecoveryLevel.HIGH:
      return RecommendedAction.CREATE_PAYMENT_LINK;
    case RecoveryLevel.MEDIUM:
      return RecommendedAction.SEND_REMINDER;
    case RecoveryLevel.LOW:
    default:
      return RecommendedAction.HUMAN_REVIEW;
  }
}
