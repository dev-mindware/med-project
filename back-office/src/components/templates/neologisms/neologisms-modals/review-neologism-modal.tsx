"use client";

import { ReviewRecordModal } from "@/components/shared/supervision";
import { useReviewNeologism } from "@/hooks";
import { currentNeologismStore } from "@/stores";

export function ReviewNeologismModal() {
  const { currentNeologism } = currentNeologismStore();
  const { mutateAsync } = useReviewNeologism();

  return (
    <ReviewRecordModal
      modalId="NEOLOGISM_REVIEW_MODAL"
      module="neologisms"
      record={currentNeologism}
      name={currentNeologism?.entry}
      onReview={mutateAsync}
    />
  );
}
