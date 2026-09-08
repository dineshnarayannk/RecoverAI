export interface DashboardMetrics {
  totalRevenueLost: number;
  recoveredAmount: number;
  recoveryRate: number;
  activeCases: number;
  customers: number;
  totalPayments: number;
  failedPayments: number;
}

export type RecoveryLevelType = "HIGH" | "MEDIUM" | "LOW";

export type RecoveryCaseStatusType =
  | "OPEN"
  | "IN_PROGRESS"
  | "RECOVERED"
  | "FAILED"
  | "ESCALATED";

export type RecommendedActionType =
  | "CREATE_PAYMENT_LINK"
  | "SEND_REMINDER"
  | "HUMAN_REVIEW"
  | "RETRY_PAYMENT";

export interface RecoveryOverviewItem {
  id: string;
  paymentId: string;
  customerName: string;
  customerEmail: string | null;
  amount: number;
  currency: string;
  recoveryScore: number;
  recoveryLevel: RecoveryLevelType;
  status: RecoveryCaseStatusType;
  recommendedAction: RecommendedActionType;
  createdAt: string;
  updatedAt: string;
}

export type RecoveryActionTypeEnum =
  | "PAYMENT_LINK"
  | "SMS_REMINDER"
  | "EMAIL_REMINDER"
  | "MANUAL_CALL";

export type RecoveryActionStatusEnum =
  | "PENDING"
  | "EXECUTED"
  | "COMPLETED"
  | "FAILED";

export interface RecentActionItem {
  id: string;
  recoveryCaseId: string;
  actionType: RecoveryActionTypeEnum;
  status: RecoveryActionStatusEnum;
  customerName: string;
  paymentAmount: number;
  currency: string;
  paymentLinkId: string | null;
  paymentLinkUrl: string | null;
  executedAt: string | null;
  createdAt: string;
}

export interface DashboardDataResponse {
  metrics: DashboardMetrics;
  recoveryCases: RecoveryOverviewItem[];
  recentActions: RecentActionItem[];
}
