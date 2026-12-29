"use client";
import { useEffect, useMemo, useState } from "react";
import { useDebounce } from "use-debounce";
import {
  Action,
  ButtonOnlyAction,
  Column,
  ListEmptyState,
    hasListFilters,
  GenericTable,
  ListPageSkeleton,
  RequestError,
  TitleList,
} from "@/components";
import { ItemStatusBadge } from "@/components/common/badges/item-status-badge";
import {
  BulkSupervisionBar,
  CompletenessBadge,
  ReviewQueueSheet,
  StatusQuickTabs,
} from "@/components/shared/supervision";
import { grammatical_category } from "@/constants";
import { useAuth, useVolnaActions, useVolnaFilters } from "@/hooks";
import { usePagination } from "@/hooks/common";
import { VolnaTermResponse } from "@/types";
import { formatDateTime } from "@/utils";
import { ButtonAddVolna } from "./common/button-add-volna";
import { VolnaFiltersTSX } from "./common/volna-filters";
import { DeleteVolnaModal, DetailsVolnaModal, ReviewVolnaModal, VolnaModal } from "./volna-modals";

export function VolnaList() {
  const { user } = useAuth();
  const { filters, clearAllFilters, setFilters, page, setPage } = useVolnaFilters();
  const [debounceSearch] = useDebounce(filters.search, 200);
  const { handleDetails, handleEdit, handleReview, handleDelete } = useVolnaActions();

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [reviewQueueOpen, setReviewQueueOpen] = useState(false);

  const filtersKey = JSON.stringify(filters);
  useEffect(() => {
    setSelectedIds([]);
  }, [page, filtersKey]);

  const {
    data: items,
    total,
    totalPages,
    goToNextPage,
    goToPreviousPage,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = usePagination<VolnaTermResponse>({
    endpoint: "/volna",
    queryKey: ["volna"],
    queryParams: { ...filters, search: debounceSearch, page },
  });

  const canSelect =
    user?.role === "ADMIN" ||
    user?.role === "SUPERVISOR" ||
    user?.role === "OPERATOR";

  const selectedItems = useMemo(
    () => items.filter((item) => selectedIds.includes(item.id)),
    [items, selectedIds]
  );

  const batchActions = (
    <BulkSupervisionBar
      module="volna"
      queryKeysToInvalidate={[["volna"]]}
      selectedItems={selectedItems}
      onClearSelection={() => setSelectedIds([])}
      onOpenReviewQueue={() => setReviewQueueOpen(true)}
    />
  );

  const columns: Column<VolnaTermResponse>[] = [
    { key: "term", header: "Vocábulo" },
    { key: "language", header: "Língua nacional" },
    {
      key: "grammaticalCategory",
      header: "Classe",
      render: (_, item) => {
        const category = grammatical_category.find((entry) => entry.value === item.grammaticalCategory);
        const subcategory = category?.subcategories.find((entry) => entry.value === item.grammaticalSubcategory);
        return <span className="text-sm text-muted-foreground">{subcategory ? `${category?.label} (${subcategory.label})` : category?.label || item.grammaticalCategory || "—"}</span>;
      },
    },
    {
      key: "createdAt",
      header: "Criado em",
      render: (_, item) => <span className="text-sm text-foreground">{formatDateTime(item.createdAt)}</span>,
    },
    {
      key: "approvalStatus",
      header: "Estado",
      render: (_, item) => <ItemStatusBadge status={item.approvalStatus} />,
    },
    {
      key: "completeness",
      header: "Qualidade",
      render: (_, item) => <CompletenessBadge module="volna" item={item} />,
    },
    {
      key: "action",
      header: "Acção",
      render: (_, item) => {
        const isAdmin = user?.role === "ADMIN";
        const isSupervisor = user?.role === "SUPERVISOR";
        const isOperator = user?.role === "OPERATOR";
        const isOwner = user?.id === item.createdById;
        const isDraft = item.approvalStatus === "DRAFT";
        const actions: Action<VolnaTermResponse>[] = [
          { label: "Ver detalhes", onClick: handleDetails, icon: "Eye", variant: "default" as const },
        ];

        if (isAdmin || isSupervisor || (isOperator && isOwner && isDraft)) {
          actions.push({ label: "Editar", onClick: handleEdit, icon: "Pencil", variant: "default" as const });
        }

        if (isAdmin || isSupervisor) {
          actions.push({ label: "Rever", onClick: handleReview, icon: "CircleCheckBig", variant: "default" as const });
        }

        if (isAdmin || isSupervisor || (isOperator && isOwner && isDraft)) {
          actions.push({ label: "Eliminar", onClick: handleDelete, icon: "Trash2", variant: "destructive" as const });
        }

        return <ButtonOnlyAction data={item} actions={actions} />;
      },
    },
  ];

  if (isError) return <RequestError refetch={refetch} message="Erro ao carregar os dados" />;

  return (
    <div className="mt-6 space-y-8">
      <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
        <TitleList
          title="VOLNA"
          suTitle="Vocabulário das Línguas Nacionais de Angola"
        />
        <ButtonAddVolna />
      </div>

      <StatusQuickTabs
        module="volna"
        value={filters.approvalStatus}
        onChange={(status) => {
          setSelectedIds([]);
          setFilters({ approvalStatus: status });
        }}
      />

      <VolnaFiltersTSX />

      {isLoading && items.length === 0 ? (
        <ListPageSkeleton cols={7} />
      ) : items.length > 0 ? (
        <div className={isFetching ? "opacity-60 transition-opacity duration-150" : "transition-opacity duration-150"}>
          <GenericTable<VolnaTermResponse>
            page={page}
            data={items}
            columns={columns}
            total={total}
            totalPages={totalPages}
            setPage={setPage}
            goToNextPage={goToNextPage}
            goToPreviousPage={goToPreviousPage}
            selectable={canSelect}
            selectedIds={selectedIds}
            onSelectChange={setSelectedIds}
            batchActions={batchActions}
            emptyMessage="Nenhum vocábulo VOLNA encontrado"
          />
        </div>
      ) : (
        <ListEmptyState
          icon="Languages"
          title="Ainda não há vocábulos VOLNA"
          filtered={hasListFilters(filters)}
          onClearFilters={clearAllFilters}
          action={<ButtonAddVolna />}
        />
      )}

      <ReviewQueueSheet
        open={reviewQueueOpen}
        onOpenChange={setReviewQueueOpen}
        module="volna"
        queryKeysToInvalidate={[["volna"]]}
        items={selectedItems}
        onCompleted={() => setSelectedIds([])}
      />

      <DetailsVolnaModal />
      <DeleteVolnaModal />
      <ReviewVolnaModal />
      <VolnaModal action="edit" />
    </div>
  );
}
