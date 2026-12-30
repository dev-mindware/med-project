import { MessageSquareWarning } from "lucide-react";

interface ReviewFeedbackProps {
  record?: {
    approvalStatus?: string | null;
    correctionNotes?: string | null;
    rejectionReason?: string | null;
  } | null;
  /** Acrescenta o que acontece ao guardar, quando mostrado num formulário. */
  editing?: boolean;
}

/** Motivo da correcção pedida ou da rejeição, para quem tem de corrigir o registo. */
export function ReviewFeedback({ record, editing }: ReviewFeedbackProps) {
  const needsCorrection = record?.approvalStatus === "NEEDS_CORRECTION";
  if (!needsCorrection && record?.approvalStatus !== "REJECTED") return null;

  const reason = needsCorrection
    ? record?.correctionNotes
    : record?.rejectionReason;

  return (
    <section className="mb-4 flex items-start gap-2.5 rounded-md border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-900 dark:text-amber-200">
      <MessageSquareWarning
        className="mt-0.5 h-4 w-4 shrink-0"
        aria-hidden="true"
      />
      <div className="min-w-0 space-y-1">
        <h3 className="font-semibold">
          {needsCorrection ? "Correcção pedida" : "Registo rejeitado"}
        </h3>
        <p className="whitespace-pre-line break-words">
          {reason || "Não foi indicado nenhum motivo."}
        </p>
        {editing && needsCorrection && (
          <p className="text-xs">
            Quando quem criou o registo guarda as alterações, ele volta a ficar
            pendente de aprovação.
          </p>
        )}
      </div>
    </section>
  );
}
