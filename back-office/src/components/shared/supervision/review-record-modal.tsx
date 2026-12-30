"use client";

import { useId } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";
import { GlobalModal } from "@/components/modal";
import { Button } from "@/components/ui/button";
import { ButtonSubmit } from "@/components/ui/button-submit";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import type { SupervisionModule } from "@/services/bulk-supervision-service";
import { useModal } from "@/stores";
import type { ApprovalStatus } from "@/types";
import { ErrorMessage } from "@/utils/messages";
import { appendReason, QuickReasonChips } from "./bulk-supervision-bar";
import { CompletenessBadge } from "./completeness-badge";
import { ReviewFeedback } from "./review-feedback";
import { ReviewFields } from "./review-fields";

type ReviewFormData = { status: ApprovalStatus | ""; reason: string };

interface ReviewRecordModalProps {
  modalId: string;
  module: SupervisionModule;
  record:
    | {
        id: string;
        approvalStatus?: ApprovalStatus | null;
        rejectionReason?: string | null;
        correctionNotes?: string | null;
      }
    | null
    | undefined;
  /** Nome do registo, mostrado no título. */
  name?: string;
  onReview: (payload: {
    id: string;
    data: { status: ApprovalStatus; reason?: string };
  }) => Promise<unknown>;
}

const DECISIONS: Array<{
  value: ApprovalStatus;
  label: string;
  hint: string;
}> = [
  {
    value: "APPROVED",
    label: "Aprovar",
    hint: "O registo passa a aprovado e pode ser publicado.",
  },
  {
    value: "NEEDS_CORRECTION",
    label: "Pedir correcção",
    hint: "Volta a quem o criou, com o motivo que indicar.",
  },
  {
    value: "REJECTED",
    label: "Rejeitar",
    hint: "O registo não é aceite. O motivo é enviado a quem o criou.",
  },
  {
    value: "PENDING_APPROVAL",
    label: "Devolver a pendente",
    hint: "Volta à lista de registos por aprovar.",
  },
  {
    value: "DRAFT",
    label: "Passar a rascunho",
    hint: "Quem o criou pode voltar a editá-lo antes de submeter.",
  },
  {
    value: "ARCHIVED",
    label: "Arquivar",
    hint: "Sai do fluxo de revisão, sem ser eliminado.",
  },
];

const needsReason = (status: ReviewFormData["status"]) =>
  status === "REJECTED" || status === "NEEDS_CORRECTION";

/** Revisão individual de um registo, igual em todos os módulos do vocabulário. */
export function ReviewRecordModal(props: ReviewRecordModalProps) {
  const { open } = useModal();
  if (!props.record || !open[props.modalId]) return null;
  return (
    <ReviewRecordForm key={props.record.id} {...props} record={props.record} />
  );
}

function ReviewRecordForm({
  modalId,
  module,
  record,
  name,
  onReview,
}: ReviewRecordModalProps & {
  record: NonNullable<ReviewRecordModalProps["record"]>;
}) {
  const { closeModal } = useModal();
  const queryClient = useQueryClient();
  const id = useId();
  const formId = `${modalId}-form`;

  const {
    control,
    register,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ReviewFormData>({ defaultValues: { status: "", reason: "" } });
  const status = useWatch({ control, name: "status" });

  const decisions = DECISIONS.filter(
    ({ value }) => value !== record.approvalStatus,
  );
  const chosen = decisions.find(({ value }) => value === status);

  const onSubmit = async (form: ReviewFormData) => {
    if (!form.status) return;
    try {
      await onReview({
        id: record.id,
        data: {
          status: form.status,
          reason: needsReason(form.status) ? form.reason.trim() : undefined,
        },
      });
      void queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      closeModal(modalId);
    } catch (error: any) {
      ErrorMessage(
        error?.response?.data?.message ||
          "Não foi possível guardar a revisão. Verifique a ligação e tente novamente.",
      );
    }
  };

  return (
    <GlobalModal
      id={modalId}
      title={`Rever: ${name || "registo"}`}
      description="Leia o registo e escolha a decisão."
      className="sm:max-w-lg"
      footer={
        <div className="flex justify-end gap-3">
          <Button
            variant="outline"
            onClick={() => closeModal(modalId)}
            disabled={isSubmitting}
          >
            Cancelar
          </Button>
          <ButtonSubmit form={formId} isLoading={isSubmitting}>
            {chosen?.label ?? "Guardar decisão"}
          </ButtonSubmit>
        </div>
      }
    >
      <form
        id={formId}
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5 px-1 py-4"
      >
        <div className="space-y-4 rounded-md border bg-muted/30 p-4">
          <CompletenessBadge module={module} item={record} />
          <ReviewFields module={module} item={record} />
        </div>
        <ReviewFeedback record={record} />

        <Controller
          control={control}
          name="status"
          rules={{ required: "Escolha uma decisão." }}
          render={({ field: { value, onChange, ref } }) => (
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">Decisão *</legend>
              <RadioGroup
                value={value}
                onValueChange={onChange}
                aria-label="Decisão"
                aria-invalid={!!errors.status}
                aria-describedby={errors.status ? `${id}-error` : undefined}
                className="gap-2"
              >
                {decisions.map((decision, index) => (
                  <label
                    key={decision.value}
                    htmlFor={`${id}-${decision.value}`}
                    className="flex cursor-pointer items-start gap-3 rounded-md border p-3 hover:bg-muted/50 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5"
                  >
                    <RadioGroupItem
                      ref={index === 0 ? ref : undefined}
                      id={`${id}-${decision.value}`}
                      value={decision.value}
                      aria-labelledby={`${id}-${decision.value}-label`}
                      aria-describedby={`${id}-${decision.value}-hint`}
                      className="mt-0.5"
                    />
                    <span className="space-y-0.5 text-sm">
                      <span
                        id={`${id}-${decision.value}-label`}
                        className="block font-medium"
                      >
                        {decision.label}
                      </span>
                      <span
                        id={`${id}-${decision.value}-hint`}
                        className="block text-xs text-muted-foreground"
                      >
                        {decision.hint}
                      </span>
                    </span>
                  </label>
                ))}
              </RadioGroup>
              {errors.status && (
                <p
                  id={`${id}-error`}
                  role="alert"
                  className="text-sm text-destructive"
                >
                  {errors.status.message}
                </p>
              )}
            </fieldset>
          )}
        />

        {needsReason(status) && (
          <div className="space-y-3">
            <QuickReasonChips
              onPick={(chip) =>
                setValue("reason", appendReason(getValues("reason"), chip), {
                  shouldValidate: true,
                })
              }
            />
            <Textarea
              label="Motivo *"
              placeholder="Diga o que está em falta ou o que deve ser corrigido."
              {...register("reason", {
                validate: (value) =>
                  value.trim().length > 0 ||
                  "Indique o motivo, para que o registo possa ser corrigido.",
              })}
              error={errors.reason?.message}
              rows={3}
            />
          </div>
        )}
      </form>
    </GlobalModal>
  );
}
