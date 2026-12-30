import type { ApprovalStatus, UserRole } from "@/types";

type PermissionUser =
  { id?: string; role?: UserRole | string } | null | undefined;
type PermissionRecord = {
  createdById?: string | null;
  assignedToId?: string | null;
  approvalStatus?: ApprovalStatus | string | null;
};

/** O que cada perfil pode fazer a um registo. Segue as mesmas regras da API. */
export function getRecordPermissions(
  user: PermissionUser,
  record: PermissionRecord,
) {
  const isAdmin = user?.role === "ADMIN";
  const isReviewer = isAdmin || user?.role === "SUPERVISOR";
  const isOperator = user?.role === "OPERATOR" && Boolean(user.id);
  const isOwner = record.createdById === user?.id;
  const isDraft = record.approvalStatus === "DRAFT";

  const operatorCanChange =
    isOperator &&
    (isOwner || record.assignedToId === user?.id) &&
    (isDraft || record.approvalStatus === "NEEDS_CORRECTION");

  return {
    canEdit: isReviewer || operatorCanChange,
    canSubmit: operatorCanChange,
    canReview: isReviewer,
    canDelete: isAdmin || (isOperator && isOwner && isDraft),
  };
}
