"use client";

import { useState } from "react";
import { ListFilterBar, PaginatedSelect } from "@/components/shared";
import { useEventRegistrationsFilters } from "@/hooks";
import { usePagination } from "@/hooks/common";

const STATUS_OPTIONS = [
  { label: "Pendente", value: "PENDING" },
  { label: "Aprovado", value: "APPROVED" },
  { label: "Rejeitado", value: "REJECTED" },
  { label: "Cancelado", value: "CANCELLED" },
  { label: "Compareceu", value: "ATTENDED" },
];

const SORT_OPTIONS = [{ label: "Data de inscrição", value: "createdAt" }];

export function EventRegistrationsFiltersTSX() {
  const { filters, setFilters, clearAllFilters } =
    useEventRegistrationsFilters();
  const [eventsPage, setEventsPage] = useState(1);

  const {
    data: events,
    totalPages: eventsTotalPages,
    isLoading: isLoadingEvents,
  } = usePagination<{ id: string; title: string }>({
    endpoint: "/events",
    queryKey: ["events-for-filter"],
    queryParams: { page: eventsPage, limit: 10 },
  });

  const eventsOptions = events.map((e) => ({ label: e.title, value: e.id }));

  const hasActiveFilters = Boolean(
    filters.status ||
      filters.search ||
      filters.startDate ||
      filters.endDate ||
      filters.orderBy ||
      filters.eventId
  );

  const extraControls = (
    <PaginatedSelect
      options={[{ label: "Todos os eventos", value: "" }, ...eventsOptions]}
      value={filters.eventId}
      onChange={(val) => setFilters({ eventId: val || null })}
      isLoading={isLoadingEvents}
      pagination={{ page: eventsPage, totalPages: eventsTotalPages || 1 }}
      onPageChange={setEventsPage}
      placeholder="Filtrar por evento..."
      className="w-full sm:w-[180px]"
    />
  );

  return (
    <ListFilterBar
      search={filters.search}
      onSearchChange={(val) => setFilters({ search: val })}
      searchPlaceholder="Pesquisar inscrições..."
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
      dateLabel="Inscrição"
      startDate={filters.startDate}
      endDate={filters.endDate}
      onDateRangeChange={(startDate, endDate) =>
        setFilters({ startDate, endDate })
      }
      extraControls={extraControls}
      extraActiveCount={filters.eventId ? 1 : 0}
      onApplyBatch={(patch) => setFilters(patch as any)}
      onClearAll={clearAllFilters}
      hasActiveFilters={hasActiveFilters}
    />
  );
}
