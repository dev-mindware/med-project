"use client";

import { ReviewRecordModal } from "@/components/shared/supervision";
import { useReviewAnthroponym } from "@/hooks";
import { currentAnthroponymStore } from "@/stores";

export function ReviewAnthroponymModal() {
  const { currentAnthroponym } = currentAnthroponymStore();
  const { mutateAsync } = useReviewAnthroponym();

  return (
    <ReviewRecordModal
      modalId="REVIEW_MODAL"
      module="anthroponyms"
      record={currentAnthroponym}
      name={currentAnthroponym?.name}
      onReview={mutateAsync}
    />
  );
}
