"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { ItemStatusBadge } from "@/components/common/badges/item-status-badge";
import { CompletenessBadge } from "./completeness-badge";
import { ReviewFeedback } from "./review-feedback";
import { ReviewFields } from "./review-fields";
import { appendReason, QuickReasonChips } from "./bulk-supervision-bar";
import { useBulkSupervision } from "@/hooks/common/use-bulk-supervision";
import type { SupervisionModule } from "@/services/bulk-supervision-service";
import type { ApprovalStatus } from "@/types";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MessageSquareWarning,
  XCircle,
} from "lucide-react";

interface ReviewQueueSheetProps<T extends { id: string }> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  module: SupervisionModule;
  queryKeysToInvalidate: string[][];
  items: T[];
  onCompleted?: () => void;
}

function getItemTitle(item: Record<string, any>): string {
  return item.entry || item.toponym || item.name || item.term || "Registo";
}

export function ReviewQueueSheet<T extends { id: string }>({
  open,
  ...props
}: ReviewQueueSheetProps<T>) {
  return (
    <Sheet open={open} onOpenChange={props.onOpenChange}>
      <SheetContent className="flex flex-col sm:max-w-xl p-0">
        <ReviewQueue {...props} />
      </SheetContent>
    </Sheet>
  );
}

function ReviewQueue<T extends { id: string }>({
  onOpenChange,
  module,
  queryKeysToInvalidate,
  items: currentItems,
  onCompleted,
}: Omit<ReviewQueueSheetProps<T>, "open">) {
  // A lista é recarregada após cada revisão e perde os já revistos. A fila
  // guarda os registos com que abriu, para não saltar nenhum.
  const [items] = useState(currentItems);
  const [reviewedStatus, setReviewedStatus] = useState<
    Record<string, ApprovalStatus>
  >({});
  const [index, setIndex] = useState(0);
  const [feedbackMode, setFeedbackMode] = useState<
    "NEEDS_CORRECTION" | "REJECTED" | null
  >(null);
  const [reason, setReason] = useState("");
  const processedCount = Object.keys(reviewedStatus).length;

  const { bulkReviewAsync, isBulkReviewing } = useBulkSupervision(
    module,
    queryKeysToInvalidate,
  );

  const currentItem = items[index] as Record<string, any> | undefined;
  const total = items.length;

  const advance = useCallback(() => {
    setFeedbackMode(null);
    setReason("");
    if (index + 1 < total) {
      setIndex((i) => i + 1);
    } else {
      onOpenChange(false);
      onCompleted?.();
    }
  }, [index, total, onOpenChange, onCompleted]);

  const review = useCallback(
    async (status: ApprovalStatus, reviewReason?: string) => {
      if (!currentItem || isBulkReviewing) return;
      const { id } = currentItem;
      try {
        const result = await bulkReviewAsync({
          ids: [id],
          status,
          reason: reviewReason,
        });
        // Registo ignorado pela API: o aviso explica porquê e a fila não avança
        if (result.updatedCount === 0) return;
      } catch {
        // O hook já mostrou o erro; o motivo escrito mantém-se para nova tentativa
        return;
      }
      setReviewedStatus((prev) => ({ ...prev, [id]: status }));
      advance();
    },
    [currentItem, isBulkReviewing, bulkReviewAsync, advance],
  );

  const handleApproveCurrent = useCallback(() => review("APPROVED"), [review]);

  const handleSubmitFeedback = () => {
    if (!feedbackMode || !reason.trim()) return;
    void review(feedbackMode, reason.trim());
  };

  // Atalhos de teclado (desactivados quando o foco está em input/textarea)
  useEffect(() => {
    if (!currentItem) return;

    const onKeyDown = (e: KeyboardEvent) => {
      // Ctrl+A, Ctrl+C e Ctrl+R são do navegador; tecla presa não repete a acção
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;

      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || target?.isContentEditable) {
        return;
      }

      if (e.key === "a" || e.key === "A") {
        e.preventDefault();
        // A escrever um motivo, "A" não pode aprovar por engano
        if (!feedbackMode) handleApproveCurrent();
      } else if (e.key === "c" || e.key === "C") {
        e.preventDefault();
        setFeedbackMode("NEEDS_CORRECTION");
      } else if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        setFeedbackMode("REJECTED");
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        if (index + 1 < total) {
          setFeedbackMode(null);
          setReason("");
          setIndex((i) => i + 1);
        }
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (index > 0) {
          setFeedbackMode(null);
          setReason("");
          setIndex((i) => i - 1);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [currentItem, index, total, feedbackMode, handleApproveCurrent]);

  if (!currentItem) return null;

  const status = reviewedStatus[currentItem.id] ?? currentItem.approvalStatus;

  return (
    <>
      <SheetHeader className="border-b px-6 py-4">
        <div className="flex items-center justify-between gap-2 pr-6">
          <Badge variant="secondary" className="tabular-nums">
            Item {index + 1} de {total}
          </Badge>
          <span className="text-xs text-muted-foreground tabular-nums">
            {processedCount} revisto(s) nesta sessão
          </span>
        </div>
        <SheetTitle className="text-xl mt-2">
          {getItemTitle(currentItem)}
        </SheetTitle>
        <SheetDescription asChild>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {status && <ItemStatusBadge status={status} />}
            <CompletenessBadge module={module} item={currentItem} />
          </div>
        </SheetDescription>
      </SheetHeader>

      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        <ReviewFeedback record={{ ...currentItem, approvalStatus: status }} />
        <ReviewFields module={module} item={currentItem} />

        {feedbackMode && (
          <div className="rounded-md border border-border bg-muted/40 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-foreground">
                {feedbackMode === "NEEDS_CORRECTION"
                  ? "Motivo do pedido de correcção"
                  : "Motivo da rejeição"}
              </p>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setFeedbackMode(null);
                  setReason("");
                }}
              >
                Cancelar
              </Button>
            </div>

            <QuickReasonChips
              onPick={(chip) => setReason((prev) => appendReason(prev, chip))}
            />

            <Textarea
              label="Motivo *"
              autoFocus
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Descreva o motivo obrigatório..."
              rows={3}
              disabled={isBulkReviewing}
            />

            <Button
              size="sm"
              variant={feedbackMode === "REJECTED" ? "destructive" : "default"}
              disabled={isBulkReviewing || reason.trim().length === 0}
              onClick={handleSubmitFeedback}
              className="w-full"
            >
              {isBulkReviewing
                ? "A guardar..."
                : feedbackMode === "NEEDS_CORRECTION"
                  ? "Pedir Correcção e Avançar"
                  : "Rejeitar e Avançar"}
            </Button>
          </div>
        )}
      </div>

      <SheetFooter className="border-t px-6 py-4 flex-col gap-3 sm:flex-col">
        <div className="flex flex-wrap items-center gap-2 w-full">
          <Button
            size="sm"
            variant="default"
            disabled={isBulkReviewing}
            onClick={handleApproveCurrent}
            className="flex-1"
          >
            <CheckCircle2 className="h-4 w-4" />
            Aprovar (A)
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={isBulkReviewing}
            onClick={() => setFeedbackMode("NEEDS_CORRECTION")}
            className="flex-1"
          >
            <MessageSquareWarning className="h-4 w-4" />
            Corrigir (C)
          </Button>
          <Button
            size="sm"
            variant="destructive"
            disabled={isBulkReviewing}
            onClick={() => setFeedbackMode("REJECTED")}
            className="flex-1"
          >
            <XCircle className="h-4 w-4" />
            Rejeitar (R)
          </Button>
        </div>

        <div className="flex items-center justify-between w-full text-xs text-muted-foreground">
          <Button
            size="sm"
            variant="ghost"
            disabled={index === 0 || isBulkReviewing}
            onClick={() => {
              setFeedbackMode(null);
              setReason("");
              setIndex((i) => Math.max(0, i - 1));
            }}
          >
            <ChevronLeft className="h-4 w-4" />
            Anterior (←)
          </Button>

          <Button
            size="sm"
            variant="ghost"
            disabled={index + 1 >= total || isBulkReviewing}
            onClick={() => {
              setFeedbackMode(null);
              setReason("");
              setIndex((i) => Math.min(total - 1, i + 1));
            }}
          >
            Saltar (→)
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </SheetFooter>
    </>
  );
}
