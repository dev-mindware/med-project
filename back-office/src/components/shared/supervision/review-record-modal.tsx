"use client";

import { Controller, useForm, useWatch } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";
import { GlobalModal } from "@/components/modal";
import { Button } from "@/components/ui/button";
import { ButtonSubmit } from "@/components/ui/button-submit";
import { SelectField } from "@/components/ui/select-field";
import { Textarea } from "@/components/ui/textarea";
import { APPROVAL_STATUS_OPTIONS } from "@/constants/approval-status";
import { useModal } from "@/stores";
import type { ApprovalStatus } from "@/types";
import { ErrorMessage } from "@/utils/messages";

type ReviewFormData = { status: ApprovalStatus; reason: string };

interface ReviewRecordModalProps {
  modalId: string;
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

const needsReason = (status: ApprovalStatus) =>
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
  record,
  name,
  onReview,
}: ReviewRecordModalProps & {
  record: NonNullable<ReviewRecordModalProps["record"]>;
}) {
  const { closeModal } = useModal();
  const queryClient = useQueryClient();
  const formId = `${modalId}-form`;

  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ReviewFormData>({
    defaultValues: {
      status: record.approvalStatus || "PENDING_APPROVAL",
      reason:
        (record.approvalStatus === "NEEDS_CORRECTION"
          ? record.correctionNotes
          : record.rejectionReason) || "",
    },
  });
  const reasonRequired = needsReason(useWatch({ control, name: "status" }));

  const onSubmit = async ({ status, reason }: ReviewFormData) => {
    try {
      await onReview({
        id: record.id,
        data: { status, reason: reason.trim() || undefined },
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
      description="Escolha o novo estado de aprovação. O motivo é enviado a quem criou o registo."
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
            Guardar Revisão
          </ButtonSubmit>
        </div>
      }
    >
      <form
        id={formId}
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5 px-1 py-4"
      >
        <Controller
          control={control}
          name="status"
          render={({ field: { value, onChange } }) => (
            <SelectField
              label="Estado de Aprovação"
              value={value}
              options={APPROVAL_STATUS_OPTIONS}
              onValueChange={onChange}
            />
          )}
        />
        <Textarea
          label={reasonRequired ? "Motivo *" : "Observações (opcional)"}
          {...register("reason", {
            validate: (value, form) =>
              !needsReason(form.status) ||
              value.trim().length > 0 ||
              "Indique o motivo, para que o registo possa ser corrigido.",
          })}
          error={errors.reason?.message}
          rows={4}
        />
      </form>
    </GlobalModal>
  );
}
