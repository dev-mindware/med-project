"use client";

import { useState } from "react";
import { ListFilterBar, PaginatedSelect } from "@/components/shared";
import { Input } from "@/components";
import { useEntriesFilters, useAuth } from "@/hooks";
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

const GRAMMATICAL_CATEGORY_OPTIONS = [
  { label: "Substantivo", value: "substantivo" },
  { label: "Adjectivo", value: "adjectivo" },
  { label: "Verbo", value: "verbo" },
  { label: "Advérbio", value: "advérbio" },
  { label: "Pronome", value: "pronome" },
  { label: "Preposição", value: "preposição" },
  { label: "Conjunção", value: "conjunção" },
  { label: "Interjeição", value: "interjeição" },
  { label: "Numeral", value: "numeral" },
  { label: "Artigo", value: "artigo" },
];

const ENTRY_TYPE_OPTIONS = [
  { label: "VONALP", value: "vocabulary" },
  { label: "VONALP-EP", value: "vocabularyEP" },
  { label: "Estrangeirismo", value: "foreignism" },
  { label: "Vocabulário Geral", value: "general" },
  { label: "Com Divisão Silábica", value: "hasSyllabicDivision" },
  { label: "Com Pronúncia", value: "hasPronunciation" },
  { label: "Com Etimologia", value: "hasEtymology" },
  { label: "Com Áudio", value: "hasAudio" },
  { label: "Sigla / Acrónimo", value: "hasAcronym" },
  { label: "Abreviatura", value: "hasAbbreviation" },
];

const LETTER_OPTIONS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((l) => ({
  label: `Letra ${l}`,
  value: l,
}));

const SORT_OPTIONS = [
  { label: "Data de criação", value: "createdAt" },
  { label: "Entrada (A–Z)", value: "entry" },
  { label: "Frequência", value: "frequency" },
];

function expandEntryTypePatch(val: string | null) {
  if (!val) {
    return {
      entryType: null,
      isVocabulary: null,
      isVocabularyEP: null,
      isForeignism: null,
    };
  }
  return {
    entryType: val,
    isVocabulary: val === "vocabulary" ? "true" : null,
    isVocabularyEP: val === "vocabularyEP" ? "true" : null,
    isForeignism: val === "foreignism" ? "true" : null,
  };
}

export function EntriesFiltersTSX() {
  const { filters, setFilters, clearAllFilters } = useEntriesFilters();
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
    filters.entryType ||
    (filters.isVocabulary === "true"
      ? "vocabulary"
      : filters.isVocabularyEP === "true"
        ? "vocabularyEP"
        : filters.isForeignism === "true"
          ? "foreignism"
          : null);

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
      filters.grammaticalCategory ||
      filters.entryType ||
      filters.letter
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
      searchPlaceholder="Pesquisar entradas..."
      filters={[
        {
          key: "grammaticalCategory",
          label: "Categoria",
          icon: "Bookmark",
          options: GRAMMATICAL_CATEGORY_OPTIONS,
          value: filters.grammaticalCategory,
          onChange: (val) => setFilters({ grammaticalCategory: val }),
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
          key: "entryType",
          label: "Tipo",
          icon: "Tag",
          options: ENTRY_TYPE_OPTIONS,
          value: currentType,
          onChange: (val) => setFilters(expandEntryTypePatch(val)),
        },
        {
          key: "letter",
          label: "Letra",
          icon: "Type",
          options: LETTER_OPTIONS,
          value: filters.letter,
          searchableOptions: true,
          onChange: (val) => setFilters({ letter: val }),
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
        const next: Record<string, string | null> = { ...patch };
        if ("entryType" in patch) {
          Object.assign(next, expandEntryTypePatch(patch.entryType ?? null));
        }
        setFilters(next as any);
      }}
      onClearAll={clearAllFilters}
      hasActiveFilters={hasActiveFilters}
    />
  );
}
