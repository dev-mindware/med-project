"use client";

import {
  ButtonOnlyAction,
  type Action,
} from "@/components/common/button-actions/button-only-action";
import { useAuth } from "@/hooks/auth";
import { useBulkSupervision } from "@/hooks/common/use-bulk-supervision";
import type { SupervisionModule } from "@/services/bulk-supervision-service";
import type { VonalpVocabularyType } from "@/types";
import { getRecordPermissions } from "@/utils/record-permissions";

interface RecordActionsProps<T> {
  module: SupervisionModule;
  item: T;
  onDetails: (item: T) => void;
  onEdit: (item: T) => void;
  onReview: (item: T) => void;
  onDelete: (item: T) => void;
  /** Só nos módulos que entram no VONALP. */
  onToggleVonalp?: (
    id: string,
    type: VonalpVocabularyType,
    isMarked?: boolean,
  ) => void;
}

/** Menu de acções de uma linha, igual em todos os módulos do vocabulário. */
export function RecordActions<
  T extends {
    id: string;
    createdById?: string | null;
    approvalStatus?: string | null;
    isVocabulary?: boolean;
    isVocabularyEP?: boolean;
  },
>({
  module,
  item,
  onDetails,
  onEdit,
  onReview,
  onDelete,
  onToggleVonalp,
}: RecordActionsProps<T>) {
  const { user } = useAuth();
  const { bulkReview, isBulkReviewing } = useBulkSupervision(module);
  const { canEdit, canSubmit, canReview, canDelete } = getRecordPermissions(
    user,
    item,
  );

  const actions: Action<T>[] = [
    { label: "Ver detalhes", onClick: onDetails, icon: "Eye" },
  ];

  if (canSubmit) {
    actions.push({
      label: "Submeter para aprovação",
      onClick: ({ id }) => {
        if (!isBulkReviewing) {
          bulkReview({ ids: [id], status: "PENDING_APPROVAL" });
        }
      },
      icon: "Send",
    });
  }
  if (canReview) {
    actions.push({ label: "Rever", onClick: onReview, icon: "CircleCheckBig" });
  }
  if (canEdit) {
    actions.push({ label: "Editar", onClick: onEdit, icon: "Pencil" });
  }
  if (onToggleVonalp) {
    actions.push(
      {
        label: item.isVocabulary ? "Remover VONALP" : "Marcar VONALP",
        onClick: ({ id, isVocabulary }) =>
          onToggleVonalp(id, "VONALP", isVocabulary),
        icon: item.isVocabulary ? "BookmarkX" : "BookmarkPlus",
      },
      {
        label: item.isVocabularyEP ? "Remover VONALP-EP" : "Marcar VONALP-EP",
        onClick: ({ id, isVocabularyEP }) =>
          onToggleVonalp(id, "VONALP_EP", isVocabularyEP),
        icon: item.isVocabularyEP ? "BookmarkX" : "BookmarkPlus",
      },
    );
  }
  if (canDelete) {
    actions.push({
      label: "Eliminar",
      onClick: onDelete,
      icon: "Trash2",
      variant: "destructive",
    });
  }

  return <ButtonOnlyAction data={item} actions={actions} />;
}
