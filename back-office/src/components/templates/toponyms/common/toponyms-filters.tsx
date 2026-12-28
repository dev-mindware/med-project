"use client";

import { useState } from "react";
import { ListFilterBar, PaginatedSelect } from "@/components/shared";
import { Input } from "@/components";
import { useToponymsFilters, useAuth } from "@/hooks";
import { usePagination } from "@/hooks/common";
import { UserResponse } from "@/types";
import { ao_provinces } from "@/constants/toponym";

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
  { label: "Topónimo (A–Z)", value: "toponym" },
];

function expandTypePatch(val: string | null) {
  return {
    isVocabulary: val === "vocabulary" ? "true" : null,
    isVocabularyEP: val === "vocabularyEP" ? "true" : null,
    isForeignism: val === "foreignism" ? "true" : null,
  };
}

export function ToponymsFiltersTSX() {
  const { filters, setFilters, clearAllFilters } = useToponymsFilters();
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
  const provinceOptions = ao_provinces.map((p) => ({
    label: p.label,
    value: p.value,
  }));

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
      filters.createdById ||
      filters.languageCode ||
      filters.province
  );

  const extraActiveCount =
    (filters.createdById ? 1 : 0) + (filters.languageCode ? 1 : 0);

  const extraControls = (
    <>
      {canFilterCreator && (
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
      )}
      <Input
        value={filters.languageCode || ""}
        onChange={(e) =>
          setFilters({ languageCode: e.target.value || null })
        }
        placeholder="Código da língua"
        startIcon="Languages"
        className="h-10 w-full sm:w-[160px]"
      />
    </>
  );

  return (
    <ListFilterBar
      search={filters.search}
      onSearchChange={(val) => setFilters({ search: val })}
      searchPlaceholder="Pesquisar topónimos..."
      filters={[
        {
          key: "province",
          label: "Província",
          icon: "MapPin",
          options: provinceOptions,
          value: filters.province,
          searchableOptions: true,
          onChange: (val) => setFilters({ province: val }),
        },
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
      extraActiveCount={extraActiveCount}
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
