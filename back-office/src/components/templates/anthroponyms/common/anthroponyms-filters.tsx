"use client";

import { useState } from "react";
import { ListFilterBar, PaginatedSelect } from "@/components/shared";
import { useAnthroponymsFilters, useAuth } from "@/hooks";
import { usePagination } from "@/hooks/common";
import { UserResponse } from "@/types";

const APPROVAL_STATUS_OPTIONS = [
  { label: "Rascunho", value: "DRAFT" },
  { label: "Pendente", value: "PENDING_APPROVAL" },
  { label: "Aprovado", value: "APPROVED" },
  { label: "Rejeitado", value: "REJECTED" },
  { label: "Correcção Necessária", value: "NEEDS_CORRECTION" },
  { label: "Arquivado", value: "ARCHIVED" },
];

const TYPE_OPTIONS = [
  { label: "VONALP", value: "vocabulary" },
  { label: "VONALP-EP", value: "vocabularyEP" },
  { label: "Estrangeirismo", value: "foreignism" },
];

const SORT_OPTIONS = [
  { label: "Data de criação", value: "createdAt" },
  { label: "Nome (A–Z)", value: "name" },
];

function expandTypePatch(val: string | null) {
  return {
    isVocabulary: val === "vocabulary" ? "true" : null,
    isVocabularyEP: val === "vocabularyEP" ? "true" : null,
    isForeignism: val === "foreignism" ? "true" : null,
  };
}

export function AnthroponymsFiltersTSX() {
  const { filters, setFilters, clearAllFilters } = useAnthroponymsFilters();
  const { user } = useAuth();
  const [usersPage, setUsersPage] = useState(1);

  const canFilterCreator = user?.role === "ADMIN" || user?.role === "SUPERVISOR";

  const {
    data: users,
    totalPages: usersTotalPages,
    isLoading: isLoadingUsers,
  } = usePagination<UserResponse>({
    endpoint: "/users",
    queryKey: ["users-lookup"],
    queryParams: { page: usersPage, limit: 10 },
    enabled: canFilterCreator,
    staleTime: 10 * 60 * 1000,
    prefetchNextPage: false,
  });

  const usersOptions = users.map((u) => ({ label: u.name, value: u.id }));

  const currentType =
    filters.isVocabulary === "true"
      ? "vocabulary"
      : filters.isVocabularyEP === "true"
        ? "vocabularyEP"
        : filters.isForeignism === "true"
          ? "foreignism"
          : null;

  const hasActiveFilters = Boolean(
    filters.approvalStatus ||
      filters.search ||
      filters.startDate ||
      filters.endDate ||
      filters.orderBy ||
      filters.isVocabulary ||
      filters.isVocabularyEP ||
      filters.isForeignism ||
      filters.createdById
  );

  const extraControls = canFilterCreator ? (
    <PaginatedSelect
      options={[{ label: "Todos os criadores", value: "" }, ...usersOptions]}
      value={filters.createdById}
      onChange={(val) => setFilters({ createdById: val || null })}
      isLoading={isLoadingUsers}
      pagination={{ page: usersPage, totalPages: usersTotalPages || 1 }}
      onPageChange={setUsersPage}
      placeholder="Criado por..."
      className="w-full sm:w-[165px]"
    />
  ) : undefined;

  return (
    <ListFilterBar
      search={filters.search}
      onSearchChange={(val) => setFilters({ search: val })}
      searchPlaceholder="Pesquisar antropónimos..."
      filters={[
        {
          key: "approvalStatus",
          label: "Estado",
          icon: "Activity",
          options: APPROVAL_STATUS_OPTIONS,
          value: filters.approvalStatus,
          onChange: (val) => setFilters({ approvalStatus: val }),
        },
        {
          key: "__type",
          label: "Tipo",
          icon: "Tag",
          options: TYPE_OPTIONS,
          value: currentType,
          onChange: (val) => setFilters(expandTypePatch(val)),
        },
      ]}
      sorts={SORT_OPTIONS}
      orderBy={filters.orderBy}
      orderDirection={filters.orderDirection}
      onSortChange={(orderBy, orderDirection) =>
        setFilters({ orderBy, orderDirection })
      }
      showDateRange
      dateLabel="Criação"
      startDate={filters.startDate}
      endDate={filters.endDate}
      onDateRangeChange={(startDate, endDate) =>
        setFilters({ startDate, endDate })
      }
      extraControls={extraControls}
      extraActiveCount={filters.createdById ? 1 : 0}
      onApplyBatch={(patch) => {
        const { __type, ...rest } = patch;
        const next: Record<string, string | null> = { ...rest };
        if ("__type" in patch) {
          Object.assign(next, expandTypePatch(__type ?? null));
        }
        setFilters(next as any);
      }}
      onClearAll={clearAllFilters}
      hasActiveFilters={hasActiveFilters}
    />
  );
}
