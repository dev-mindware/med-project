"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { assignmentsService } from "@/services/assignments-service";
import type { SupervisionModule } from "@/services/bulk-supervision-service";
import type {
  CreateAssignmentPayload,
  PreviewAssignmentPayload,
} from "@/types/assignments";
import { ErrorMessage, SucessMessage } from "@/utils/messages";

export function useAssignments(params?: {
  assigneeId?: string;
  module?: string;
  status?: string;
}) {
  return useQuery({
    queryKey: ["assignments", params ?? {}],
    queryFn: () => assignmentsService.list(params),
    staleTime: 30_000,
  });
}

export function useAssignmentsSummary(enabled = true) {
  return useQuery({
    queryKey: ["assignments-summary"],
    queryFn: () => assignmentsService.summary(),
    enabled,
    staleTime: 30_000,
  });
}

export function usePreviewAssignment(
  payload: PreviewAssignmentPayload,
  enabled = true,
) {
  return useQuery({
    queryKey: ["assignments-preview", payload],
    queryFn: () => assignmentsService.preview(payload),
    enabled,
    staleTime: 10_000,
  });
}

const VOCABULARY_MODULES: SupervisionModule[] = [
  "entries",
  "toponyms",
  "anthroponyms",
  "foreignisms",
  "neologisms",
  "volna",
];

export function useAssignmentMutations() {
  const queryClient = useQueryClient();

  const invalidateAll = () => {
    void queryClient.invalidateQueries({ queryKey: ["assignments"] });
    void queryClient.invalidateQueries({ queryKey: ["assignments-summary"] });
    void queryClient.invalidateQueries({ queryKey: ["assignments-preview"] });
    void queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
    // Listas e contagens por estado: [módulo, ...] e [módulo, "status-counts"]
    for (const name of VOCABULARY_MODULES) {
      void queryClient.invalidateQueries({ queryKey: [name] });
    }
  };

  const createBatch = useMutation({
    mutationFn: (payload: CreateAssignmentPayload) =>
      assignmentsService.create(payload),
    onSuccess: (batch) => {
      SucessMessage(
        `Lote criado com ${batch.assignedCount.toLocaleString("pt-PT")} registo(s) atribuído(s) a ${batch.assignee.name}.`,
      );
      invalidateAll();
    },
    onError: (err: any) => {
      ErrorMessage(
        err?.response?.data?.message || "Erro ao criar lote de atribuição.",
      );
    },
  });

  const reassignBatch = useMutation({
    mutationFn: ({
      batchId,
      newAssigneeId,
      onlyPending = true,
    }: {
      batchId: string;
      newAssigneeId: string;
      onlyPending?: boolean;
    }) => assignmentsService.reassign(batchId, { newAssigneeId, onlyPending }),
    onSuccess: (res) => {
      SucessMessage(res.message);
      invalidateAll();
    },
    onError: (err: any) => {
      ErrorMessage(
        err?.response?.data?.message || "Erro ao reatribuir o lote.",
      );
    },
  });

  const revokeBatch = useMutation({
    mutationFn: ({
      batchId,
      onlyUnapproved = true,
    }: {
      batchId: string;
      onlyUnapproved?: boolean;
    }) => assignmentsService.revoke(batchId, { onlyUnapproved }),
    onSuccess: (res) => {
      SucessMessage(res.message);
      invalidateAll();
    },
    onError: (err: any) => {
      ErrorMessage(err?.response?.data?.message || "Erro ao revogar o lote.");
    },
  });

  return { createBatch, reassignBatch, revokeBatch };
}
