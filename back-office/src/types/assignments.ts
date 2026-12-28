import type { UserRole } from "@/types";

export type AssignmentModule =
  | "ENTRY"
  | "TOPONYM"
  | "ANTHROPONYM"
  | "FOREIGNISM"
  | "NEOLOGISM"
  | "VOLNA";

export type AssignmentVocabularyScope = "ALL" | "VONALP" | "VONALP_EP";

export type AssignmentBatchStatus = "ACTIVE" | "COMPLETED" | "REVOKED";

export interface BatchProgress {
  total: number;
  pending: number;
  approved: number;
  needsCorrection: number;
  rejected: number;
  draft: number;
  reviewed: number;
  progressPercent: number;
}

export interface ReviewAssignmentBatch {
  id: string;
  title: string;
  module: AssignmentModule;
  moduleLabel: string;
  moduleRoute: string;
  vocabularyScope: AssignmentVocabularyScope;
  assigneeId: string;
  assignee: {
    id: string;
    name: string;
    email: string;
    role: UserRole;
  };
  assignedBy?: {
    id: string;
    name: string;
  } | null;
  requestedCount: number;
  assignedCount: number;
  filtersSnapshot?: Record<string, string | null> | null;
  status: AssignmentBatchStatus;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  completedAt?: string | null;
  progress: BatchProgress;
}

export interface AssignmentAssigneeSummary {
  userId: string;
  name: string;
  email: string;
  role: UserRole;
  activeBatches: number;
  totalAssigned: number;
  reviewed: number;
  pending: number;
  approved?: number;
  needsCorrection?: number;
  rejected?: number;
  progressPercent: number;
}

export interface AssignmentsSummary {
  activeBatchesCount: number;
  activeAssigneesCount: number;
  totalAssigned: number;
  totalReviewed: number;
  totalPending: number;
  overallProgressPercent: number;
  assignees: AssignmentAssigneeSummary[];
}

export interface PreviewAssignmentPayload {
  module: AssignmentModule;
  vocabularyScope?: AssignmentVocabularyScope;
  approvalStatus?: string;
  letter?: string;
  grammaticalCategory?: string;
  province?: string;
  language?: string;
}

export interface CreateAssignmentPayload extends PreviewAssignmentPayload {
  assigneeId: string;
  quantity: number;
  title?: string;
  notes?: string;
}
