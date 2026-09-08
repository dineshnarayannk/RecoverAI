import {
  RecoveryLevel,
  RecoveryCaseStatus,
  RecommendedAction,
  RecoveryActionType,
  RecoveryActionStatus,
} from "@prisma/client";

export interface ScoreFactor {
  name: string;
  impact: number;
  explanation: string;
}

export interface ScoreBreakdown {
  value: number;
  level: RecoveryLevel;
  recommendedAction: RecommendedAction;
  factors: ScoreFactor[];
}

export interface RecoveryCaseItem {
  id: string;
  paymentId: string;
  customerId: string;
  customerName: string;
  customerEmail: string | null;
  paymentAmount: number;
  currency: string;
  paymentStatus: string;
  failureReason: string | null;
  recoveryScore: number;
  recoveryLevel: RecoveryLevel;
  status: RecoveryCaseStatus;
  recommendedAction: RecommendedAction;
  createdAt: string;
  updatedAt: string;
}

export interface AIDecisionItem {
  id: string;
  recommendedAction: RecommendedAction;
  recommendedTiming: string;
  confidence: number;
  reasoning: string;
  generatedMessage: string | null;
  createdAt: string;
}

export interface RecoveryActionItemDetails {
  id: string;
  actionType: RecoveryActionType;
  status: RecoveryActionStatus;
  paymentLinkId: string | null;
  paymentLinkUrl: string | null;
  executedAt: string | null;
  completedAt: string | null;
  createdAt: string;
}

export interface RecoveryCaseDetailsData {
  id: string;
  paymentId: string;
  customerId: string;
  customerName: string;
  customerEmail: string | null;
  customerPhone: string | null;
  paymentAmount: number;
  currency: string;
  paymentStatus: string;
  paymentMethod: string | null;
  failureReason: string | null;
  externalPaymentId: string | null;
  paymentDate: string;
  recoveryScore: number;
  recoveryLevel: RecoveryLevel;
  status: RecoveryCaseStatus;
  recommendedAction: RecommendedAction;
  createdAt: string;
  updatedAt: string;
  aiDecisions: AIDecisionItem[];
  recoveryActions: RecoveryActionItemDetails[];
  scoreBreakdown?: ScoreBreakdown;
}

export interface RecoveryFilters {
  status?: string;
  recoveryLevel?: string;
  recommendedAction?: string;
  page?: number;
  limit?: number;
}

export interface RecoveryStatistics {
  totalCases: number;
  openCases: number;
  highPriorityCases: number;
  recoveredCases: number;
  potentialRevenue: number;
}

export interface RecoveryCaseListResponse {
  cases: RecoveryCaseItem[];
  stats: RecoveryStatistics;
  totalCount: number;
  page: number;
  totalPages: number;
}
