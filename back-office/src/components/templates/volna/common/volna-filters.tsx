"use client";

import { ListFilterBar } from "@/components/shared";
import { grammatical_category } from "@/constants";
import { useVolnaFilters } from "@/hooks";
import { angolanNationalLanguages } from "./angolan-languages";

const APPROVAL_STATUS_OPTIONS = [
  { label: "Rascunho", value: "DRAFT" },
  { label: "Pendente", value: "PENDING_APPROVAL" },
  { label: "Aprovado", value: "APPROVED" },
  { label: "Rejeitado", value: "REJECTED" },
  { label: "Correcção Necessária", value: "NEEDS_CORRECTION" },
  { label: "Arquivado", value: "ARCHIVED" },
];

const SORT_OPTIONS = [
  { label: "Data de criação", value: "createdAt" },
  { label: "Vocábulo (A–Z)", value: "term" },
  { label: "Língua nacional", value: "language" },
];

export function VolnaFiltersTSX() {
  const { filters, setFilters, clearAllFilters } = useVolnaFilters();

  const selectedCategory = grammatical_category.find(
    (item) => item.value === filters.grammaticalCategory
  );
  const subcategoryOptions = (selectedCategory?.subcategories || []).map(
    ({ label, value }) => ({ label, value })
  );

  const hasActiveFilters = Boolean(
    filters.search ||
      filters.language ||
      filters.grammaticalCategory ||
      filters.grammaticalSubcategory ||
      filters.approvalStatus ||
      filters.orderBy
  );

  const filterDefs = [
    {
      key: "language",
      label: "Língua nacional",
      icon: "Languages" as const,
      options: angolanNationalLanguages,
      value: filters.language,
      searchableOptions: true,
      onChange: (val: string | null) => setFilters({ language: val }),
    },
    {
      key: "grammaticalCategory",
      label: "Classe gramatical",
      icon: "Tags" as const,
      options: grammatical_category.map(({ label, value }) => ({
        label,
        value,
      })),
      value: filters.grammaticalCategory,
      onChange: (val: string | null) =>
        setFilters({
          grammaticalCategory: val,
          grammaticalSubcategory: null,
        }),
    },
    ...(subcategoryOptions.length > 0
      ? [
          {
            key: "grammaticalSubcategory",
            label: "Subclasse",
            icon: "ListTree" as const,
            options: subcategoryOptions,
            value: filters.grammaticalSubcategory,
            onChange: (val: string | null) =>
              setFilters({ grammaticalSubcategory: val }),
          },
        ]
      : []),
    {
      key: "approvalStatus",
      label: "Estado",
      icon: "Activity" as const,
      options: APPROVAL_STATUS_OPTIONS,
      value: filters.approvalStatus,
      onChange: (val: string | null) => setFilters({ approvalStatus: val }),
    },
  ];

  return (
    <ListFilterBar
      search={filters.search}
      onSearchChange={(val) => setFilters({ search: val })}
      searchPlaceholder="Pesquisar vocábulos VOLNA..."
      filters={filterDefs}
      sorts={SORT_OPTIONS}
      orderBy={filters.orderBy}
      orderDirection={filters.orderDirection}
      onSortChange={(orderBy, orderDirection) =>
        setFilters({ orderBy, orderDirection })
      }
      onApplyBatch={(patch) => {
        const next: Record<string, string | null> = { ...patch };
        if (
          "grammaticalCategory" in patch &&
          patch.grammaticalCategory !== filters.grammaticalCategory
        ) {
          next.grammaticalSubcategory = null;
        }
        setFilters(next as any);
      }}
      onClearAll={clearAllFilters}
      hasActiveFilters={hasActiveFilters}
    />
  );
}
