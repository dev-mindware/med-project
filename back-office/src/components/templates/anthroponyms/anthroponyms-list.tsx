"use client";
import { usePagination, useURLSearchParams } from "@/hooks/common";
import {
  Column,
  RequestError,
  GenericTable,
  ListPageSkeleton,
  ListEmptyState,
  hasListFilters,
  TitleList,
} from "@/components";
import { AnthroponymResponse } from "@/types";
import { formatDateTime } from "@/utils";
import { useEffect, useMemo, useState } from "react";
import { useDebounce } from "use-debounce";
import { AnthroponymsFiltersTSX } from "./common/anthroponyms-filters";
import { useAnthroponymActions, useAnthroponymsFilters, useAuth, useVonalpActions } from "@/hooks";
import { ItemStatusBadge } from "@/components/common/badges/item-status-badge";
import {
  BulkSupervisionBar,
  CompletenessBadge,
  RecordActions,
  ReviewQueueSheet,
  StatusQuickTabs,
} from "@/components/shared/supervision";
import { DetailsAnthroponymModal, DeleteAnthroponymModal, AnthroponymModal, ReviewAnthroponymModal } from "./anthroponyms-modals";
import { gender } from "@/constants";
import { ButtonAddAnthroponym } from "./common/button-add-anthroponym";
import { VonalpImporter } from "@/components/templates/vonalp-importer";
import { VonalpBadges, VonalpModal } from "@/components/templates/vonalp";

export function AnthroponymsList() {
  const { filters, clearAllFilters, setFilters, page, setPage } = useAnthroponymsFilters();
  const [debounceSearch] = useDebounce(filters.search, 200);
  const { handleEdit, handleDetails, handleDelete, handleReview } = useAnthroponymActions();
  const { markOrUnmark } = useVonalpActions("ANTHROPONYM");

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
  } = usePagination<AnthroponymResponse>({
    endpoint: "/anthroponyms",
    queryKey: ["anthroponyms"],
    queryParams: { ...filters, search: debounceSearch, page },
  });

  const { user } = useAuth();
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
      module="anthroponyms"
      queryKeysToInvalidate={[["anthroponyms"]]}
      vonalpSourceType="ANTHROPONYM"
      selectedItems={selectedItems}
      onClearSelection={() => setSelectedIds([])}
      onOpenReviewQueue={() => setReviewQueueOpen(true)}
    />
  );

  const columns: Column<AnthroponymResponse>[] = [
    { key: "name", header: "Nome" },
    { 
      key: "gender", 
      header: "Género",
      render: (_, item) => {
        const g = gender.find((g) => g.value === item.gender);
        return <span className="text-sm text-muted-foreground">{g?.label || item.gender || "—"}</span>
      }
    },
    {
      key: "createdAt",
      header: "Criado em",
      render: (_, item) => (
        <div className="text-sm text-foreground">
          {formatDateTime(item.createdAt)}
        </div>
      ),
    },
    {
      key: "status",
      header: "Estado",
      render: (_, item) => {
        const status = item.approvalStatus || (item as any).status || ((item as any).isActive ? "ACTIVE" : "INACTIVE");
        return <ItemStatusBadge status={status} />;
      },
    },
    {
      key: "completeness",
      header: "Qualidade",
      render: (_, item) => <CompletenessBadge module="anthroponyms" item={item} />,
    },
    {
      key: "vonalp",
      header: "Vocabulário",
      render: (_, item) => (
        <VonalpBadges
          isVocabulary={item.isVocabulary}
          isVocabularyEP={item.isVocabularyEP}
          vonalpCompletionStatus={item.vonalpCompletionStatus}
          vonalpEpCompletionStatus={item.vonalpEpCompletionStatus}
        />
      ),
    },
    {
      key: "action",
      header: "Acção",
      render: (_, item) => (
              <RecordActions
                module="anthroponyms"
                item={item}
                onDetails={handleDetails}
                onEdit={handleEdit}
                onReview={handleReview}
                onDelete={handleDelete}
                onToggleVonalp={markOrUnmark}
              />
            ),
    },
  ];

  if (isError) {
    return (
      <RequestError refetch={refetch} message="Erro ao carregar os dados" />
    );
  }

  return (
    <div className="mt-6 space-y-8">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
        <TitleList 
          title="Antropónimos" 
          suTitle="Faça a gestão dos nomes próprios e da sua origem" 
        />
        <div className="flex flex-wrap items-center gap-2">
          <ButtonAddAnthroponym />
          <VonalpImporter kind="anthroponyms" />
        </div>
      </div>

      <StatusQuickTabs
        module="anthroponyms"
        value={filters.approvalStatus}
        onChange={(status) => {
          setSelectedIds([]);
          setFilters({ approvalStatus: status });
        }}
      />

      <AnthroponymsFiltersTSX />

      {isLoading && items.length === 0 ? (
        <ListPageSkeleton cols={7} />
      ) : items.length > 0 ? (
        <div className={isFetching ? "opacity-60 transition-opacity duration-150" : "transition-opacity duration-150"}>
          <GenericTable<AnthroponymResponse>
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
            emptyMessage="Nenhum registo encontrado"
          />
        </div>
      ) : (
        <ListEmptyState
          icon="User"
          title="Ainda não há antropónimos"
          filtered={hasListFilters(filters)}
          onClearFilters={clearAllFilters}
          action={<ButtonAddAnthroponym />}
        />
      )}

      <ReviewQueueSheet
        open={reviewQueueOpen}
        onOpenChange={setReviewQueueOpen}
        module="anthroponyms"
        queryKeysToInvalidate={[["anthroponyms"]]}
        items={selectedItems}
        onCompleted={() => setSelectedIds([])}
      />

      <DetailsAnthroponymModal />
      <DeleteAnthroponymModal />
      <ReviewAnthroponymModal />
      <AnthroponymModal action="edit" />
      <VonalpModal />
    </div>
  );
}
