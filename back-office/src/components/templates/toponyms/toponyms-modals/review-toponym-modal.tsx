"use client";

import { ReviewRecordModal } from "@/components/shared/supervision";
import { useReviewToponym } from "@/hooks";
import { currentToponymStore } from "@/stores";

export function ReviewToponymModal() {
  const { currentToponym } = currentToponymStore();
  const { mutateAsync } = useReviewToponym();

  return (
    <ReviewRecordModal
      modalId="REVIEW_MODAL"
      module="toponyms"
      record={currentToponym}
      name={currentToponym?.toponym}
      onReview={mutateAsync}
    />
  );
}
