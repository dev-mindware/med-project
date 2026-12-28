"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  bulkSupervisionService,
  type BulkActionResult,
  type SupervisionModule,
} from "@/services/bulk-supervision-service";
import { ApprovalStatus, VonalpSourceType, VonalpVocabularyType } from "@/types";
import { ErrorMessage, SucessMessage, WarningMessage } from "@/utils/messages";

function notifyBulkResult(result: BulkActionResult) {
  if (result.updatedCount === 0 && result.skippedCount > 0) {
    WarningMessage(result.message);
  } else if (result.skippedCount > 0) {
    WarningMessage(result.message);
  } else {
    SucessMessage(result.message);
  }
}

function getApiErrorMessage(error: unknown, fallback: string): string {
  const err = error as any;
  return err?.response?.data?.message || err?.message || fallback;
}

export function useModuleStatusCounts(module: SupervisionModule) {
  return useQuery({
    queryKey: [module, "status-counts"],
    queryFn: () => bulkSupervisionService.getStatusCounts(module),
    staleTime: 15_000,
  });
}

export function useBulkSupervision(
  module: SupervisionModule,
  queryKeysToInvalidate: string[][] = [[module]],
  vonalpSourceType?: VonalpSourceType
) {
  const queryClient = useQueryClient();

  const invalidateAll = () => {
    for (const key of queryKeysToInvalidate) {
      queryClient.invalidateQueries({ queryKey: key });
    }
    queryClient.invalidateQueries({ queryKey: [module, "status-counts"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
  };

  const bulkReviewMutation = useMutation({
    mutationFn: (payload: {
      ids: string[];
      status: ApprovalStatus;
      reason?: string;
    }) => bulkSupervisionService.bulkReview(module, payload),
    onSuccess: (res) => {
      invalidateAll();
      notifyBulkResult(res);
    },
    onError: (err) => {
      ErrorMessage(getApiErrorMessage(err, "Erro ao executar revisão em massa."));
    },
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: (ids: string[]) => bulkSupervisionService.bulkDelete(module, ids),
    onSuccess: (res) => {
      invalidateAll();
      notifyBulkResult(res);
    },
    onError: (err) => {
      ErrorMessage(getApiErrorMessage(err, "Erro ao eliminar registos em massa."));
    },
  });

  const bulkVonalpMutation = useMutation({
    mutationFn: (payload: {
      action: "mark" | "unmark";
      sourceIds: string[];
      vocabularyType: VonalpVocabularyType;
    }) => {
      if (!vonalpSourceType) {
        return Promise.reject(new Error("Módulo não suporta marcação VONALP."));
      }
      return bulkSupervisionService.bulkVonalp(payload.action, {
        sourceType: vonalpSourceType,
        sourceIds: payload.sourceIds,
        vocabularyType: payload.vocabularyType,
      });
    },
    onSuccess: (res) => {
      invalidateAll();
      notifyBulkResult(res);
    },
    onError: (err) => {
      ErrorMessage(getApiErrorMessage(err, "Erro ao actualizar marcação VONALP em massa."));
    },
  });

  return {
    bulkReview: bulkReviewMutation.mutate,
    bulkReviewAsync: bulkReviewMutation.mutateAsync,
    isBulkReviewing: bulkReviewMutation.isPending,

    bulkDelete: bulkDeleteMutation.mutate,
    bulkDeleteAsync: bulkDeleteMutation.mutateAsync,
    isBulkDeleting: bulkDeleteMutation.isPending,

    bulkVonalp: bulkVonalpMutation.mutate,
    bulkVonalpAsync: bulkVonalpMutation.mutateAsync,
    isBulkVonalping: bulkVonalpMutation.isPending,

    isBusy:
      bulkReviewMutation.isPending ||
      bulkDeleteMutation.isPending ||
      bulkVonalpMutation.isPending,
  };
}

