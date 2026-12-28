"use client";

import { ListFilterBar } from "@/components/shared";
import { Input } from "@/components";
import { useEventsFilters } from "@/hooks";

const STATUS_OPTIONS = [
  { label: "Rascunho", value: "DRAFT" },
  { label: "Publicado", value: "PUBLISHED" },
  { label: "Cancelado", value: "CANCELLED" },
  { label: "Arquivado", value: "ARCHIVED" },
];

const PERIOD_OPTIONS = [
  { label: "Próximos", value: "upcoming" },
  { label: "A Decorrer", value: "ongoing" },
  { label: "Passados", value: "past" },
];

const SORT_OPTIONS = [
  { label: "Data de criação", value: "createdAt" },
  { label: "Título (A–Z)", value: "title" },
  { label: "Data do evento", value: "startDate" },
];

export function EventsFiltersTSX() {
  const { filters, setFilters, clearAllFilters } = useEventsFilters();

  const hasActiveFilters = Boolean(
    filters.status ||
      filters.search ||
      filters.startDate ||
      filters.endDate ||
      filters.orderBy ||
      filters.period ||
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
      searchPlaceholder="Pesquisar eventos..."
      filters={[
        {
          key: "status",
          label: "Estado",
          icon: "Activity",
          options: STATUS_OPTIONS,
          value: filters.status,
          onChange: (val) => setFilters({ status: val }),
        },
        {
          key: "period",
          label: "Período",
          icon: "Calendar",
          options: PERIOD_OPTIONS,
          value: filters.period,
          onChange: (val) => setFilters({ period: val }),
        },
      ]}
      sorts={SORT_OPTIONS}
      orderBy={filters.orderBy === "name" ? "title" : filters.orderBy}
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
