"use client";

import { ReviewRecordModal } from "@/components/shared/supervision";
import { useReviewForeignism } from "@/hooks";
import { currentForeignismStore } from "@/stores";

export function ReviewForeignismModal() {
  const { currentForeignism } = currentForeignismStore();
  const { mutateAsync } = useReviewForeignism();

  return (
    <ReviewRecordModal
      modalId="REVIEW_MODAL"
      module="foreignisms"
      record={currentForeignism}
      name={currentForeignism?.term}
      onReview={mutateAsync}
    />
  );
}
