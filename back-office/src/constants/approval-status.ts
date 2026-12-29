import type { ApprovalStatus } from "@/types";

/** Nome único de cada estado de aprovação, igual em etiquetas, filtros e formulários. */
export const APPROVAL_STATUS_LABELS: Record<ApprovalStatus, string> = {
  DRAFT: "Rascunho",
  PENDING_APPROVAL: "Pendente",
  NEEDS_CORRECTION: "Por Corrigir",
  APPROVED: "Aprovado",
  REJECTED: "Rejeitado",
  ARCHIVED: "Arquivado",
};

export const APPROVAL_STATUS_OPTIONS = (
  Object.keys(APPROVAL_STATUS_LABELS) as ApprovalStatus[]
).map((value) => ({ value, label: APPROVAL_STATUS_LABELS[value] }));
