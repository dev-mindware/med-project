"use client";

import { ListFilterBar } from "@/components/shared";
import { Input } from "@/components";
import { useBlogPostsFilters } from "@/hooks";

const STATUS_OPTIONS = [
  { label: "Rascunho", value: "DRAFT" },
  { label: "Publicado", value: "PUBLISHED" },
  { label: "Arquivado", value: "ARCHIVED" },
];

const SORT_OPTIONS = [
  { label: "Data de criação", value: "createdAt" },
  { label: "Título (A–Z)", value: "title" },
];

export function BlogPostsFiltersTSX() {
  const { filters, setFilters, clearAllFilters } = useBlogPostsFilters();

  const hasActiveFilters = Boolean(
    filters.status ||
      filters.search ||
      filters.startDate ||
      filters.endDate ||
      filters.orderBy ||
      filters.category
  );

  const extraControls = (
    <Input
      placeholder="Categoria..."
      value={filters.category || ""}
      onChange={(e) => setFilters({ category: e.target.value || null })}
      startIcon="Tag"
      className="h-10 w-full sm:w-[155px]"
    />
  );

  return (
    <ListFilterBar
      search={filters.search}
      onSearchChange={(val) => setFilters({ search: val })}
      searchPlaceholder="Pesquisar publicações..."
      filters={[
        {
          key: "status",
          label: "Estado",
          icon: "Activity",
          options: STATUS_OPTIONS,
          value: filters.status,
          onChange: (val) => setFilters({ status: val }),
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
      extraActiveCount={filters.category ? 1 : 0}
      onApplyBatch={(patch) => setFilters(patch as any)}
      onClearAll={clearAllFilters}
      hasActiveFilters={hasActiveFilters}
    />
  );
}
