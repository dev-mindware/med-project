"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks";
import { useBulkSupervision } from "@/hooks/common/use-bulk-supervision";
import { evaluateCompleteness } from "@/utils/completeness";
import { getRecordPermissions } from "@/utils/record-permissions";
import type { SupervisionModule } from "@/services/bulk-supervision-service";
import type { VonalpSourceType, VonalpVocabularyType } from "@/types";
import {
  AlertTriangle,
  BookmarkPlus,
  CheckCircle2,
  ChevronDown,
  ListChecks,
  MessageSquareWarning,
    Send,
  Trash2,
  XCircle,
} from "lucide-react";

export const QUICK_REASONS = [
  "Fora do AO45",
  "Definição incompleta",
  "Falta exemplo contextual",
  "Divisão silábica incorrecta",
  "Categoria gramatical incorrecta",
  "Registo duplicado",
] as const;

export function appendReason(current: string, chip: string): string {
  const trimmed = current.trim();
  if (!trimmed) return chip;
  if (trimmed.toLowerCase().includes(chip.toLowerCase())) return current;
  return `${trimmed}; ${chip}`;
}

/** Motivos frequentes, como botões que preenchem o campo do motivo. */
export function QuickReasonChips({
  onPick,
}: {
  onPick: (chip: string) => void;
}) {
  return (
    <div
      className="flex flex-wrap gap-1.5"
      role="group"
      aria-label="Motivos frequentes"
    >
      {QUICK_REASONS.map((chip) => (
        <Badge
          key={chip}
          variant="outline"
          asChild
          className="min-h-6 cursor-pointer"
        >
          <button type="button" onClick={() => onPick(chip)}>
            + {chip}
          </button>
        </Badge>
      ))}
    </div>
  );
}

type BulkDialogMode = "approve" | "correction" | "reject" | "delete" | null;

interface BulkSupervisionBarProps<
  T extends {
    id: string;
    createdById?: string | null;
        assignedToId?: string | null;
    approvalStatus?: string;
  },
> {
  module: SupervisionModule;
  queryKeysToInvalidate: string[][];
  vonalpSourceType?: VonalpSourceType;
  selectedItems: T[];
  onClearSelection: () => void;
  onOpenReviewQueue?: () => void;
}

export function BulkSupervisionBar<
  T extends {
    id: string;
    createdById?: string | null;
        assignedToId?: string | null;
    approvalStatus?: string;
  },
>({
  module,
  queryKeysToInvalidate,
  vonalpSourceType,
  selectedItems,
  onClearSelection,
  onOpenReviewQueue,
}: BulkSupervisionBarProps<T>) {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const isSupervisor = user?.role === "SUPERVISOR";
  const isOperator = user?.role === "OPERATOR";
  const canReview = isAdmin || isSupervisor;

  const {
    bulkReview,
    bulkDelete,
    bulkVonalp,
    isBulkReviewing,
    isBulkDeleting,
    isBulkVonalping,
    isBusy,
  } = useBulkSupervision(module, queryKeysToInvalidate, vonalpSourceType);

  const [dialogMode, setDialogMode] = useState<BulkDialogMode>(null);
  const [reason, setReason] = useState("");

  const selectedIds = useMemo(
    () => selectedItems.map((i) => i.id),
    [selectedItems],
  );

  const { completeIds, incompleteCount } = useMemo(() => {
    const complete: string[] = [];
    let incomplete = 0;
    for (const item of selectedItems) {
      if (evaluateCompleteness(module, item).isComplete) {
        complete.push(item.id);
      } else {
        incomplete += 1;
      }
    }
    return { completeIds: complete, incompleteCount: incomplete };
  }, [module, selectedItems]);

  
  const idsWhere = (permission: "canSubmit" | "canDelete") =>
    selectedItems
      .filter((item) => getRecordPermissions(user, item)[permission])
      .map((item) => item.id);
  const operatorDraftIds = isOperator ? idsWhere("canDelete") : [];
  const submittableIds = isOperator ? idsWhere("canSubmit") : [];

  const closeDialog = () => {
    setDialogMode(null);
    setReason("");
  };

  const handleApprove = (onlyComplete: boolean) => {
    const targetIds = onlyComplete ? completeIds : selectedIds;
    if (targetIds.length === 0) return;
    bulkReview(
      { ids: targetIds, status: "APPROVED" },
      {
        onSuccess: () => {
          onClearSelection();
          closeDialog();
        },
      },
    );
  };

  const handleFeedbackAction = (status: "NEEDS_CORRECTION" | "REJECTED") => {
    const trimmed = reason.trim();
    if (!trimmed || selectedIds.length === 0) return;
    bulkReview(
      { ids: selectedIds, status, reason: trimmed },
      {
        onSuccess: () => {
          onClearSelection();
          closeDialog();
        },
      },
    );
  };

  const handleSubmitForApproval = () => {
    if (submittableIds.length === 0) return;
    bulkReview(
      { ids: submittableIds, status: "PENDING_APPROVAL" },
      { onSuccess: onClearSelection },
    );
  };
  
  const handleDelete = () => {
    const targetIds = isAdmin ? selectedIds : operatorDraftIds;
    if (targetIds.length === 0) return;
    bulkDelete(targetIds, {
      onSuccess: () => {
        onClearSelection();
        closeDialog();
      },
    });
  };

  const handleVonalp = (
    action: "mark" | "unmark",
    vocabularyType: VonalpVocabularyType,
  ) => {
    if (selectedIds.length === 0) return;
    bulkVonalp(
      { action, sourceIds: selectedIds, vocabularyType },
      {
        onSuccess: () => {
          onClearSelection();
        },
      },
    );
  };

  if (selectedIds.length === 0) return null;

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {canReview && (
          <>
            {onOpenReviewQueue && (
              <Button
                size="sm"
                variant="outline"
                onClick={onOpenReviewQueue}
                disabled={isBusy}
              >
                <ListChecks className="h-3.5 w-3.5" />
                Rever em Fila ({selectedIds.length})
              </Button>
            )}

            <Button
              size="sm"
              variant="default"
              onClick={() => setDialogMode("approve")}
              disabled={isBusy}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Aprovar ({selectedIds.length})
            </Button>

            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setReason("");
                setDialogMode("correction");
              }}
              disabled={isBusy}
            >
              <MessageSquareWarning className="h-3.5 w-3.5" />
              Pedir Correcção
            </Button>

            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setReason("");
                setDialogMode("reject");
              }}
              disabled={isBusy}
            >
              <XCircle className="h-3.5 w-3.5" />
              Rejeitar
            </Button>

            {vonalpSourceType && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="sm" variant="outline" disabled={isBusy}>
                    <BookmarkPlus className="h-3.5 w-3.5" />
                    VONALP
                    <ChevronDown className="h-3.5 w-3.5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Vocabulário Oficial</DropdownMenuLabel>
                  <DropdownMenuItem
                    disabled={isBulkVonalping}
                    onClick={() => handleVonalp("mark", "VONALP")}
                  >
                    Marcar como VONALP
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    disabled={isBulkVonalping}
                    onClick={() => handleVonalp("unmark", "VONALP")}
                  >
                    Desmarcar de VONALP
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel>Ensino Primário</DropdownMenuLabel>
                  <DropdownMenuItem
                    disabled={isBulkVonalping}
                    onClick={() => handleVonalp("mark", "VONALP_EP")}
                  >
                    Marcar como VONALP-EP
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    disabled={isBulkVonalping}
                    onClick={() => handleVonalp("unmark", "VONALP_EP")}
                  >
                    Desmarcar de VONALP-EP
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </>
        )}

        {isOperator && (
          <Button
            size="sm"
            onClick={handleSubmitForApproval}
            disabled={isBusy || submittableIds.length === 0}
            title={
              submittableIds.length === 0
                ? "Seleccione rascunhos ou registos por corrigir"
                : undefined
            }
          >
            <Send className="h-3.5 w-3.5" />
            {isBulkReviewing
              ? "A submeter..."
              : `Submeter para aprovação (${submittableIds.length})`}
          </Button>
        )}
        
        {isAdmin && (
          <Button
            size="sm"
            variant="destructive"
            onClick={() => setDialogMode("delete")}
            disabled={isBusy}
          >
            <Trash2 className="h-3.5 w-3.5" />
            Eliminar ({selectedIds.length})
          </Button>
        )}

        {isOperator && (
          <Button
            size="sm"
            variant="destructive"
            onClick={() => setDialogMode("delete")}
            disabled={isBusy || operatorDraftIds.length === 0}
            title={
              operatorDraftIds.length === 0
                ? "Seleccione rascunhos próprios para eliminar"
                : undefined
            }
          >
            <Trash2 className="h-3.5 w-3.5" />
            Eliminar Rascunhos ({operatorDraftIds.length})
          </Button>
        )}
      </div>

      {/* Diálogo: Aprovação em Massa (com verificação de completude) */}
      <AlertDialog
        open={dialogMode === "approve"}
        onOpenChange={(open) => !open && closeDialog()}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Aprovar registos seleccionados?</AlertDialogTitle>
            <AlertDialogDescription>
              Está prestes a aprovar {selectedIds.length}{" "}
              {selectedIds.length === 1 ? "registo" : "registos"} para
              publicação oficial.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {incompleteCount > 0 && (
            <div className="rounded-md border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-300 flex items-start gap-2.5">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold">
                  {incompleteCount} de {selectedIds.length} itens têm campos
                  obrigatórios em falta.
                </p>
                <p className="text-xs opacity-90">
                  Pode aprovar apenas os {completeIds.length} registos completos
                  ou avançar com todos.
                </p>
              </div>
            </div>
          )}

          <AlertDialogFooter className="flex-wrap gap-2">
            <AlertDialogCancel disabled={isBulkReviewing}>
              Cancelar
            </AlertDialogCancel>
            {incompleteCount > 0 && completeIds.length > 0 && (
              <Button
                variant="outline"
                disabled={isBulkReviewing}
                onClick={() => handleApprove(true)}
              >
                Aprovar só completos ({completeIds.length})
              </Button>
            )}
            <AlertDialogAction
              disabled={isBulkReviewing}
              onClick={(e) => {
                e.preventDefault();
                handleApprove(false);
              }}
            >
              {isBulkReviewing
                ? "A aprovar..."
                : incompleteCount > 0
                  ? `Aprovar todos (${selectedIds.length})`
                  : `Confirmar Aprovação (${selectedIds.length})`}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Diálogo: Pedir Correcção / Rejeitar em Massa (motivo obrigatório + chips rápidos) */}
      <AlertDialog
        open={dialogMode === "correction" || dialogMode === "reject"}
        onOpenChange={(open) => !open && closeDialog()}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {dialogMode === "correction"
                ? `Pedir correcção em ${selectedIds.length} registo(s)`
                : `Rejeitar ${selectedIds.length} registo(s)`}
            </AlertDialogTitle>
            <AlertDialogDescription>
                          O motivo é enviado a quem criou cada um dos registos
                          seleccionados.
                        </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-3">
            <QuickReasonChips
              onPick={(chip) => setReason((prev) => appendReason(prev, chip))}
            />

            <Textarea
              label="Motivo *"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Descreva o motivo ou as correcções necessárias..."
              rows={3}
              disabled={isBulkReviewing}
            />
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={isBulkReviewing}>
              Cancelar
            </AlertDialogCancel>
            <Button
              variant={dialogMode === "reject" ? "destructive" : "default"}
              disabled={isBulkReviewing || reason.trim().length === 0}
              onClick={() =>
                handleFeedbackAction(
                  dialogMode === "correction" ? "NEEDS_CORRECTION" : "REJECTED",
                )
              }
            >
              {isBulkReviewing
                ? "A processar..."
                : dialogMode === "correction"
                  ? "Enviar para Correcção"
                  : "Confirmar Rejeição"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Diálogo: Eliminação em Massa */}
      <AlertDialog
        open={dialogMode === "delete"}
        onOpenChange={(open) => !open && closeDialog()}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Eliminar registos seleccionados?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {isAdmin
                ? `Esta acção é irreversível e eliminará permanentemente ${selectedIds.length} registo(s).`
                : `Serão eliminados permanentemente ${operatorDraftIds.length} rascunho(s) da sua autoria.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isBulkDeleting}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={isBulkDeleting}
              onClick={(e) => {
                e.preventDefault();
                handleDelete();
              }}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {isBulkDeleting ? "A eliminar..." : "Confirmar Eliminação"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
