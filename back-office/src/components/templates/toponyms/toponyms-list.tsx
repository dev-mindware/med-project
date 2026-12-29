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
import { ToponymResponse } from "@/types";
import { formatDateTime } from "@/utils";
import { useEffect, useMemo, useState } from "react";
import { useDebounce } from "use-debounce";
import { ToponymsFiltersTSX } from "./common/toponyms-filters";
import { useToponymActions, useToponymsFilters, useAuth, useVonalpActions } from "@/hooks";
import { ItemStatusBadge } from "@/components/common/badges/item-status-badge";
import {
  BulkSupervisionBar,
  CompletenessBadge,
  ReviewQueueSheet,
  StatusQuickTabs,
} from "@/components/shared/supervision";
import { DetailsToponymModal, DeleteToponymModal, ToponymModal, ReviewToponymModal } from "./toponyms-modals";
import { ao_provinces, findProvince, findMunicipality } from "@/constants/toponym";
import { ButtonAddToponym } from "./common/button-add-toponym";
import { VonalpImporter } from "@/components/templates/vonalp-importer";
import { VonalpBadges, VonalpModal } from "@/components/templates/vonalp";

export function ToponymsList() {
  const { filters, clearAllFilters, setFilters, page, setPage } = useToponymsFilters();
  const [debounceSearch] = useDebounce(filters.search, 200);
  const { handleEdit, handleDetails, handleDelete, handleReview } = useToponymActions();
  const { markOrUnmark } = useVonalpActions("TOPONYM");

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
  } = usePagination<ToponymResponse>({
    endpoint: "/toponyms",
    queryKey: ["toponyms"],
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
      module="toponyms"
      queryKeysToInvalidate={[["toponyms"]]}
      vonalpSourceType="TOPONYM"
      selectedItems={selectedItems}
      onClearSelection={() => setSelectedIds([])}
      onOpenReviewQueue={() => setReviewQueueOpen(true)}
    />
  );

  const columns: Column<ToponymResponse>[] = [
    { 
      key: "toponym", 
      header: "Topónimo",
      render: (_, item) => (
        <div>
          <div className="font-medium text-foreground">{item.toponym}</div>
          {item.graphicVariation && (
            <div 
              className="text-xs text-muted-foreground mt-0.5" 
              title="Formas variantes em que a palavra pode ser escrita"
            >
              <span className="font-medium text-foreground/70">Var.:</span> {item.graphicVariation}
            </div>
          )}
        </div>
      )
    },
    { 
      key: "province", 
      header: "Província",
      render: (_, item) => {
        const p = findProvince(item.province);
        return <span className="text-sm text-muted-foreground">{p?.label || item.province || "—"}</span>;
      }
    },
    { 
      key: "municipality", 
      header: "Município",
      render: (_, item) => {
        const municipality = findMunicipality(item.province, item.municipality);
        return <span className="text-sm text-muted-foreground">{municipality?.label || item.municipality || "—"}</span>;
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
      render: (_, item) => <CompletenessBadge module="toponyms" item={item} />,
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

        const actions: Action<ToponymResponse>[] = [
          {
            label: "Ver detalhes",
            onClick: handleDetails,
            icon: "Eye",
            variant: "default" as const,
          },
        ];

        // Edit Rule: ADMIN, SUPERVISOR or (OPERATOR + Owner + DRAFT)
        if (isAdmin || isSupervisor || (isOperator && isOwner && isDraft)) {
          actions.push({
            label: "Editar",
            onClick: handleEdit,
            icon: "Pencil",
            variant: "default" as const,
          });
        }

        if (isAdmin || isSupervisor) {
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
          title="Topónimos" 
          suTitle="Faça a gestão dos nomes geográficos e da sua classificação" 
        />
        <div className="flex flex-wrap items-center gap-2">
          <ButtonAddToponym />
          <VonalpImporter kind="toponyms" />
        </div>
      </div>

      <StatusQuickTabs
        module="toponyms"
        value={filters.approvalStatus}
        onChange={(status) => {
          setSelectedIds([]);
          setFilters({ approvalStatus: status });
        }}
      />

      <ToponymsFiltersTSX />

      {isLoading && items.length === 0 ? (
        <ListPageSkeleton cols={8} />
      ) : items.length > 0 ? (
        <div className={isFetching ? "opacity-60 transition-opacity duration-150" : "transition-opacity duration-150"}>
          <GenericTable<ToponymResponse>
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
          icon="MapPin"
          title="Ainda não há topónimos"
          filtered={hasListFilters(filters)}
          onClearFilters={clearAllFilters}
          action={<ButtonAddToponym />}
        />
      )}

      <ReviewQueueSheet
        open={reviewQueueOpen}
        onOpenChange={setReviewQueueOpen}
        module="toponyms"
        queryKeysToInvalidate={[["toponyms"]]}
        items={selectedItems}
        onCompleted={() => setSelectedIds([])}
      />

      <DetailsToponymModal />
      <DeleteToponymModal />
      <ReviewToponymModal />
      <ToponymModal action="edit" />
      <VonalpModal />
    </div>
  );
}
