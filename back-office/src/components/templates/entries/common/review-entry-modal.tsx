"use client";

import { ReviewRecordModal } from "@/components/shared/supervision";
import { useReviewEntry } from "@/hooks";
import { currentEntryStore } from "@/stores";

export function ReviewEntryModal() {
  const { currentEntry } = currentEntryStore();
  const { mutateAsync } = useReviewEntry();

  return (
    <ReviewRecordModal
      modalId="review-entry"
      record={currentEntry}
      name={currentEntry?.entry}
      onReview={mutateAsync}
    />
  );
}
