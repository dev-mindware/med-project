import { Suspense } from "react";
import { ListPageSkeleton, PageWrapper } from "@/components/common";
import { AssignmentsView } from "@/components/templates/assignments/assignments-view";

export default function AssignmentsPage() {
  return (
    <PageWrapper
      subRoute="Atribuição de Lotes"
      showSeparator={true}
      routePath="/administration/assignments"
      routeLabel="Administração"
    >
      <Suspense fallback={<ListPageSkeleton cols={7} />}>
        <AssignmentsView />
      </Suspense>
    </PageWrapper>
  );
}
