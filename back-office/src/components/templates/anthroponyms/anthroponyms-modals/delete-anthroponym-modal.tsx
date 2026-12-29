"use client";
import { Button, GlobalModal } from "@/components";
import { currentAnthroponymStore, useModal } from "@/stores";
import { ErrorMessage } from "@/utils/messages";
import { useDeleteAnthroponym } from "@/hooks";

export function DeleteAnthroponymModal() {
  const { closeModal, open } = useModal();
  const { currentAnthroponym } = currentAnthroponymStore();
  const { mutateAsync: deleteAnthroponym, isPending } = useDeleteAnthroponym();

  const isOpen = open["DELETE_MODAL"];

  async function onSubmit() {
    if (!currentAnthroponym) return;
    try {
      await deleteAnthroponym(currentAnthroponym.id);
      closeModal("DELETE_MODAL");
    } catch (error: any) {
      ErrorMessage(
        error?.response?.data?.message || "Ocorreu um erro ao eliminar"
      );
    }
  }

  return (
    <GlobalModal
      title="Eliminar Antropónimo"
      description={`O antropónimo «${currentAnthroponym?.name ?? ""}» será eliminado. Esta acção não pode ser desfeita.`}
      id="DELETE_MODAL"
      className="sm:max-w-md"
    >
      <div className="flex justify-end gap-3 mt-4">
        <Button variant="outline" onClick={() => closeModal("DELETE_MODAL")} disabled={isPending}>
          Cancelar
        </Button>
        <Button variant="destructive" onClick={onSubmit} loading={isPending}>
          Eliminar
        </Button>
      </div>
    </GlobalModal>
  );
}
