import { ApprovalStatus, VonalpSourceType, VonalpVocabularyType } from "@/types";
import { api } from "./api";

export type SupervisionModule =
  | "entries"
  | "toponyms"
  | "anthroponyms"
  | "foreignisms"
  | "neologisms"
  | "volna";

export interface BulkActionResult {
  count: number;
  updatedCount: number;
  skippedCount: number;
  ids: string[];
  skippedIds: string[];
  message: string;
}

export interface StatusCountsResponse {
  total: number;
  DRAFT: number;
  PENDING_APPROVAL: number;
  NEEDS_CORRECTION: number;
  APPROVED: number;
  REJECTED: number;
  ARCHIVED: number;
}

export const bulkSupervisionService = {
  bulkReview: async (
    module: SupervisionModule,
    data: { ids: string[]; status: ApprovalStatus; reason?: string }
  ): Promise<BulkActionResult> => {
    const res = await api.patch<BulkActionResult>(`/${module}/bulk-review`, data);
    return res.data;
  },

  bulkDelete: async (
    module: SupervisionModule,
    ids: string[]
  ): Promise<BulkActionResult> => {
    const res = await api.post<BulkActionResult>(`/${module}/bulk-delete`, { ids });
    return res.data;
  },

  getStatusCounts: async (
    module: SupervisionModule
  ): Promise<StatusCountsResponse> => {
    const res = await api.get<StatusCountsResponse>(`/${module}/status-counts`);
    return res.data;
  },

  bulkVonalp: async (
    action: "mark" | "unmark",
    payload: {
      sourceType: VonalpSourceType;
      sourceIds: string[];
      vocabularyType: VonalpVocabularyType;
    }
  ): Promise<BulkActionResult> => {
    const res = await api.post<BulkActionResult>(
      `/vonalp/bulk-${action}`,
      payload
    );
    return res.data;
  },
};

