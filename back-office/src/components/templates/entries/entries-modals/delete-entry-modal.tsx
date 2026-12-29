"use client";
import { Button, GlobalModal } from "@/components";
import { currentEntryStore, useModal } from "@/stores";
import { ErrorMessage } from "@/utils/messages";
import { useDeleteEntry } from "@/hooks";

export function DeleteEntryModal() {
  const { closeModal, open } = useModal();
  const { currentEntry } = currentEntryStore();
  const { mutateAsync: deleteEntry, isPending } = useDeleteEntry();

  const isOpen = open["DELETE_MODAL"];

  async function onSubmit() {
    if (!currentEntry) return;
    try {
      await deleteEntry(currentEntry.id);
      closeModal("DELETE_MODAL");
    } catch (error: any) {
      ErrorMessage(
        error?.response?.data?.message || "Ocorreu um erro ao eliminar"
      );
    }
  }

  return (
    <GlobalModal
      title="Eliminar Entrada"
      description={`A entrada «${currentEntry?.entry ?? ""}» será eliminada. Esta acção não pode ser desfeita.`}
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
