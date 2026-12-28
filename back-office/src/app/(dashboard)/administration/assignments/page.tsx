import { Suspense } from "react";
import { AssignmentsView } from "@/components/templates/assignments/assignments-view";

export default function AssignmentsPage() {
  return (
    <Suspense fallback={null}>
      <AssignmentsView />
    </Suspense>
  );
}
