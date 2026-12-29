"use client";
import { Button, GlobalModal } from "@/components";
import { currentForeignismStore, useModal } from "@/stores";
import { ErrorMessage } from "@/utils/messages";
import { useDeleteForeignism } from "@/hooks";

export function DeleteForeignismModal() {
  const { closeModal, open } = useModal();
  const { currentForeignism } = currentForeignismStore();
  const { mutateAsync: deleteForeignism, isPending } = useDeleteForeignism();

  const isOpen = open["DELETE_MODAL"];

  async function onSubmit() {
    if (!currentForeignism) return;
    try {
      await deleteForeignism(currentForeignism.id);
      closeModal("DELETE_MODAL");
    } catch (error: any) {
      ErrorMessage(
        error?.response?.data?.message || "Ocorreu um erro ao eliminar"
      );
    }
  }

  return (
    <GlobalModal
      title="Eliminar Estrangeirismo"
      description={`O estrangeirismo «${currentForeignism?.term ?? ""}» será eliminado. Esta acção não pode ser desfeita.`}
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
