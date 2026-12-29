"use client";
import { usePagination, useURLSearchParams } from "@/hooks/common";
import {
  Column,
  RequestError,
  GenericTable,
  ListPageSkeleton,
  ListEmptyState,
    hasListFilters,
  ButtonOnlyAction,
  TitleList,
  Action,
} from "@/components";
import { ForeignismResponse } from "@/types";
import { formatDateTime } from "@/utils";
import { useEffect, useMemo, useState } from "react";
import { useDebounce } from "use-debounce";
import { ForeignismsFiltersTSX } from "./common/foreignisms-filters";
import { useForeignismActions, useForeignismsFilters, useAuth, useVonalpActions } from "@/hooks";
import { ItemStatusBadge } from "@/components/common/badges/item-status-badge";
import {
  BulkSupervisionBar,
  CompletenessBadge,
  ReviewQueueSheet,
  StatusQuickTabs,
} from "@/components/shared/supervision";
import { DetailsForeignismModal, DeleteForeignismModal, ForeignismModal, ReviewForeignismModal } from "./foreignisms-modals";
import { grammatical_category } from "@/constants";
import { ButtonAddForeignism } from "./common/button-add-foreignism";
import { VonalpImporter } from "@/components/templates/vonalp-importer";
import { VonalpBadges, VonalpModal } from "@/components/templates/vonalp";

export function ForeignismsList() {
  const { filters, clearAllFilters, setFilters, page, setPage } = useForeignismsFilters();
  const [debounceSearch] = useDebounce(filters.search, 200);
  const { handleEdit, handleDetails, handleDelete, handleReview } = useForeignismActions();
  const { markOrUnmark } = useVonalpActions("FOREIGNISM");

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
  } = usePagination<ForeignismResponse>({
    endpoint: "/foreignisms",
    queryKey: ["foreignisms"],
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
      module="foreignisms"
      queryKeysToInvalidate={[["foreignisms"]]}
      vonalpSourceType="FOREIGNISM"
      selectedItems={selectedItems}
      onClearSelection={() => setSelectedIds([])}
      onOpenReviewQueue={() => setReviewQueueOpen(true)}
    />
  );

  const columns: Column<ForeignismResponse>[] = [
    { key: "term", header: "Vocábulo" },
    { key: "originalLanguage", header: "Língua de Origem" },
    { 
      key: "grammaticalCategory", 
      header: "Categoria",
      render: (_, item) => {
        const cat = grammatical_category.find((c) => c.value === item.grammaticalCategory);
        return <span className="text-sm text-muted-foreground">{cat?.label || item.grammaticalCategory || "—"}</span>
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
      render: (_, item) => <CompletenessBadge module="foreignisms" item={item} />,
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
      render: (_, item) => {
        const isOwner = user?.id === item.createdById;
        const isDraft = item.approvalStatus === "DRAFT";
        const isAdmin = user?.role === "ADMIN";
        const isSupervisor = user?.role === "SUPERVISOR";
        const isOperator = user?.role === "OPERATOR";

        const actions: Action<ForeignismResponse>[] = [
          {
            label: "Ver detalhes",
            onClick: handleDetails,
            icon: "Eye",
            variant: "default" as const,
          },
        ];

        // Edit Rule: ADMIN, SUPERVISOR, or (OPERATOR + Owner + DRAFT)
        if (isAdmin || isSupervisor || (isOperator && isOwner && isDraft)) {
          actions.push({
            label: "Editar",
            onClick: handleEdit,
            icon: "Pencil",
            variant: "default" as const,
          });
        }

        if (user?.role === "ADMIN" || user?.role === "SUPERVISOR") {
          actions.push(
            {
              label: "Rever",
              onClick: handleReview,
              icon: "CircleCheckBig",
              variant: "default" as const,
            }
          );
        }

        actions.push(
          {
            label: item.isVocabulary ? "Remover VONALP" : "Marcar VONALP",
            onClick: (current) => markOrUnmark(current.id, "VONALP", current.isVocabulary),
            icon: item.isVocabulary ? "BookmarkX" : "BookmarkPlus",
            variant: "default" as const,
          },
          {
            label: item.isVocabularyEP ? "Remover VONALP-EP" : "Marcar VONALP-EP",
            onClick: (current) => markOrUnmark(current.id, "VONALP_EP", current.isVocabularyEP),
            icon: item.isVocabularyEP ? "BookmarkX" : "BookmarkPlus",
            variant: "default" as const,
          },
        );

        // Delete Rule: ADMIN or (OPERATOR + Owner + DRAFT)
        if (isAdmin || (isOperator && isOwner && isDraft)) {
          actions.push({
            label: "Eliminar",
            onClick: handleDelete,
            icon: "Trash2",
            variant: "destructive" as const,
          });
        }

        return (
          <ButtonOnlyAction
            data={item}
            actions={actions}
          />
        );
      },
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
          title="Estrangeirismos" 
          suTitle="Faça a gestão dos vocábulos estrangeiros e da sua influência" 
        />
        <div className="flex flex-wrap items-center gap-2">
          <ButtonAddForeignism />
          <VonalpImporter kind="foreignisms" />
        </div>
      </div>

      <StatusQuickTabs
        module="foreignisms"
        value={filters.approvalStatus}
        onChange={(status) => {
          setSelectedIds([]);
          setFilters({ approvalStatus: status });
        }}
      />

      <ForeignismsFiltersTSX />

      {isLoading && items.length === 0 ? (
        <ListPageSkeleton cols={8} />
      ) : items.length > 0 ? (
        <div className={isFetching ? "opacity-60 transition-opacity duration-150" : "transition-opacity duration-150"}>
          <GenericTable<ForeignismResponse>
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
          icon="Globe"
          title="Ainda não há estrangeirismos"
          filtered={hasListFilters(filters)}
          onClearFilters={clearAllFilters}
          action={<ButtonAddForeignism />}
        />
      )}

      <ReviewQueueSheet
        open={reviewQueueOpen}
        onOpenChange={setReviewQueueOpen}
        module="foreignisms"
        queryKeysToInvalidate={[["foreignisms"]]}
        items={selectedItems}
        onCompleted={() => setSelectedIds([])}
      />

      <DetailsForeignismModal />
      <DeleteForeignismModal />
      <ReviewForeignismModal />
      <ForeignismModal action="edit" />
      <VonalpModal />
    </div>
  );
}
