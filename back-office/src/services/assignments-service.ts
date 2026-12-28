import { api } from "./api";
import type {
  AssignmentsSummary,
  CreateAssignmentPayload,
  PreviewAssignmentPayload,
  ReviewAssignmentBatch,
} from "@/types/assignments";

export const assignmentsService = {
  async preview(payload: PreviewAssignmentPayload) {
    const { data } = await api.post<{
      module: string;
      vocabularyScope: string;
      availableCount: number;
    }>("/assignments/preview", payload);
    return data;
  },

  async create(payload: CreateAssignmentPayload) {
    const { data } = await api.post<ReviewAssignmentBatch>(
      "/assignments",
      payload
    );
    return data;
  },

  async list(params?: {
    assigneeId?: string;
    module?: string;
    status?: string;
  }) {
    const { data } = await api.get<ReviewAssignmentBatch[]>("/assignments", {
      params,
    });
    return data;
  },

  async summary() {
    const { data } = await api.get<AssignmentsSummary>("/assignments/summary");
    return data;
  },

  async reassign(
    batchId: string,
    payload: { newAssigneeId: string; onlyPending?: boolean }
  ) {
    const { data } = await api.patch<{
      batchId: string;
      newAssigneeId: string;
      newAssigneeName: string;
      reassignedRecords: number;
      message: string;
    }>(`/assignments/${batchId}/reassign`, payload);
    return data;
  },

  async revoke(batchId: string, payload?: { onlyUnapproved?: boolean }) {
    const { data } = await api.post<{
      batchId: string;
      releasedRecords: number;
      message: string;
    }>(`/assignments/${batchId}/revoke`, payload ?? { onlyUnapproved: true });
    return data;
  },
};
