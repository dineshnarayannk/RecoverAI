import { Payment, PaymentStatus, RecoveryCase, RecoveryCaseStatus } from "@prisma/client";
import { ScoreFactor } from "@/types/recovery";

export interface CustomerHistoryData {
  pastPayments: Payment[];
  activeRecoveryCasesCount: number;
}

/**
 * Factor A: Historical Success Rate (+25 max points)
 */
export function evalHistoricalSuccessRate(
  pastPayments: Payment[]
): ScoreFactor {
  const completedPayments = pastPayments.filter(
    (p) => p.status === PaymentStatus.SUCCESS || p.status === PaymentStatus.FAILED
  );

  if (completedPayments.length === 0) {
    return {
      name: "Historical Success Rate",
      impact: 12,
      explanation: "No prior payment history available. Neutral baseline applied.",
    };
  }

  const successCount = completedPayments.filter(
    (p) => p.status === PaymentStatus.SUCCESS
  ).length;

  const rate = Math.round((successCount / completedPayments.length) * 100);

  let impact = 0;
  if (rate >= 90) impact = 25;
  else if (rate >= 75) impact = 20;
  else if (rate >= 50) impact = 12;
  else if (rate >= 25) impact = 5;
  else impact = 0;

  return {
    name: "Historical Success Rate",
    impact,
    explanation: `Customer has a ${rate}% historical payment completion rate (${successCount}/${completedPayments.length} successful).`,
  };
}

/**
 * Factor B: Successful Payment Volume (+15 max points)
 */
export function evalSuccessfulHistoryVolume(
  pastPayments: Payment[]
): ScoreFactor {
  const successCount = pastPayments.filter(
    (p) => p.status === PaymentStatus.SUCCESS
  ).length;

  let impact = 0;
  let text = "";

  if (successCount >= 3) {
    impact = 15;
    text = `Established track record with ${successCount} past successful payments.`;
  } else if (successCount > 0) {
    impact = 8;
    text = `Moderate payment history with ${successCount} past successful payment(s).`;
  } else {
    impact = 0;
    text = "First-time customer with no prior completed successful payments.";
  }

  return {
    name: "Successful Payment Volume",
    impact,
    explanation: text,
  };
}

/**
 * Factor C: Payment Amount Consistency (+15 max points)
 */
export function evalPaymentConsistency(
  pastPayments: Payment[]
): ScoreFactor {
  const successfulAmounts = pastPayments
    .filter((p) => p.status === PaymentStatus.SUCCESS)
    .map((p) => Number(p.amount));

  if (successfulAmounts.length <= 1) {
    return {
      name: "Payment Consistency",
      impact: 8,
      explanation: "Insufficient transaction volume to measure amount variance. Neutral score assigned.",
    };
  }

  const avg = successfulAmounts.reduce((a, b) => a + b, 0) / successfulAmounts.length;
  const variance =
    successfulAmounts.reduce((a, b) => a + Math.pow(b - avg, 2), 0) /
    successfulAmounts.length;
  const stdDev = Math.sqrt(variance);

  const cv = avg > 0 ? stdDev / avg : 0;

  let impact = 8;
  let text = "";

  if (cv <= 0.2) {
    impact = 15;
    text = "Highly consistent subscription and renewal amount patterns.";
  } else if (cv <= 0.5) {
    impact = 10;
    text = "Moderate consistency in historical payment amounts.";
  } else {
    impact = 5;
    text = "Fluctuating or variable transaction amounts observed.";
  }

  return {
    name: "Payment Consistency",
    impact,
    explanation: text,
  };
}

/**
 * Factor D: Failure History Penalty (-15 max points)
 */
export function evalFailureHistory(
  pastPayments: Payment[]
): ScoreFactor {
  const failedCount = pastPayments.filter(
    (p) => p.status === PaymentStatus.FAILED
  ).length;

  let impact = 0;
  let text = "";

  if (failedCount === 0) {
    impact = 0;
    text = "Clean payment record with zero past payment failures.";
  } else if (failedCount === 1) {
    impact = -5;
    text = "1 past failed payment recorded on customer profile.";
  } else if (failedCount === 2) {
    impact = -10;
    text = "2 past payment failures recorded.";
  } else {
    impact = -15;
    text = `Multiple repeated transaction failures (${failedCount} past failures).`;
  }

  return {
    name: "Failure History Penalty",
    impact,
    explanation: text,
  };
}

/**
 * Factor E: Recent Payment Activity (+10 max points)
 */
export function evalRecentActivity(
  pastPayments: Payment[],
  currentPaymentDate: Date
): ScoreFactor {
  const successfulDates = pastPayments
    .filter((p) => p.status === PaymentStatus.SUCCESS)
    .map((p) => p.createdAt.getTime());

  if (successfulDates.length === 0) {
    return {
      name: "Recent Activity",
      impact: 0,
      explanation: "No recent successful payment activity recorded.",
    };
  }

  const latestSuccessMs = Math.max(...successfulDates);
  const diffDays = Math.round(
    (currentPaymentDate.getTime() - latestSuccessMs) / (1000 * 60 * 60 * 24)
  );

  let impact = 0;
  let text = "";

  if (diffDays <= 35) {
    impact = 10;
    text = `Customer successfully paid within the last ${diffDays} days.`;
  } else if (diffDays <= 65) {
    impact = 6;
    text = `Customer successfully paid within the last ${diffDays} days.`;
  } else if (diffDays <= 95) {
    impact = 3;
    text = `Last successful payment was ${diffDays} days ago.`;
  } else {
    impact = 0;
    text = `Customer account inactive for over ${diffDays} days.`;
  }

  return {
    name: "Recent Activity",
    impact,
    explanation: text,
  };
}

/**
 * Factor F: First/Isolated Failure Signal (+10 max points)
 */
export function evalFirstFailureSignal(
  pastPayments: Payment[]
): ScoreFactor {
  const completedCount = pastPayments.filter(
    (p) => p.status === PaymentStatus.SUCCESS || p.status === PaymentStatus.FAILED
  ).length;

  const failedCount = pastPayments.filter(
    (p) => p.status === PaymentStatus.FAILED
  ).length;

  if (completedCount > 0 && failedCount === 0) {
    return {
      name: "First Failure Signal",
      impact: 10,
      explanation: "First isolated failure for an otherwise reliable customer (likely temporary decline).",
    };
  }

  return {
    name: "First Failure Signal",
    impact: 0,
    explanation: "Failure is not an isolated event.",
  };
}

/**
 * Factor G: Unresolved Recovery Cases (-10 max points)
 */
export function evalUnresolvedCases(
  activeCasesCount: number
): ScoreFactor {
  let impact = 0;
  let text = "";

  if (activeCasesCount === 0) {
    impact = 0;
    text = "Zero unresolved active recovery cases.";
  } else if (activeCasesCount === 1) {
    impact = -5;
    text = "1 other active recovery case already pending for this customer.";
  } else {
    impact = -10;
    text = `${activeCasesCount} multiple unresolved active recovery cases pending.`;
  }

  return {
    name: "Unresolved Cases Penalty",
    impact,
    explanation: text,
  };
}

/**
 * Factor H: Payment Amount Behavior (+10 max points)
 */
export function evalPaymentAmountRatio(
  currentAmount: number,
  pastPayments: Payment[]
): ScoreFactor {
  const successfulAmounts = pastPayments
    .filter((p) => p.status === PaymentStatus.SUCCESS)
    .map((p) => Number(p.amount));

  if (successfulAmounts.length === 0) {
    return {
      name: "Payment Amount Behavior",
      impact: 5,
      explanation: "Standard initial transaction amount.",
    };
  }

  const avg = successfulAmounts.reduce((a, b) => a + b, 0) / successfulAmounts.length;
  const ratio = avg > 0 ? currentAmount / avg : 1;

  let impact = 5;
  let text = "";

  if (ratio <= 1.25) {
    impact = 10;
    text = `Transaction amount (${currentAmount.toLocaleString("en-IN")}) matches customer's normal payment range.`;
  } else if (ratio <= 2.0) {
    impact = 5;
    text = `Transaction amount is slightly above customer's average historical payment (${Math.round(avg).toLocaleString("en-IN")}).`;
  } else {
    impact = 2;
    text = `Transaction amount is significantly higher than customer's historical average (${Math.round(avg).toLocaleString("en-IN")}).`;
  }

  return {
    name: "Payment Amount Behavior",
    impact,
    explanation: text,
  };
}
