"use client";

import { ReviewRecordModal } from "@/components/shared/supervision";
import { useReviewVolnaTerm } from "@/hooks";
import { currentVolnaStore } from "@/stores";

export function ReviewVolnaModal() {
  const { currentVolnaTerm } = currentVolnaStore();
  const { mutateAsync } = useReviewVolnaTerm();

  return (
    <ReviewRecordModal
      modalId="VOLNA_REVIEW_MODAL"
      module="volna"
      record={currentVolnaTerm}
      name={currentVolnaTerm?.term}
      onReview={mutateAsync}
    />
  );
}
