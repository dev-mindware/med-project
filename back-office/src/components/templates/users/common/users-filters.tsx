"use client";

import { ListFilterBar } from "@/components/shared";
import { useUsersFilters } from "@/hooks";

const ROLE_OPTIONS = [
  { label: "Administrador", value: "ADMIN" },
  { label: "Supervisor", value: "SUPERVISOR" },
  { label: "Operador", value: "OPERATOR" },
];

const STATUS_OPTIONS = [
  { label: "Activo", value: "true" },
  { label: "Inactivo", value: "false" },
];

const SORT_OPTIONS = [
  { label: "Data de criação", value: "createdAt" },
  { label: "Nome (A–Z)", value: "name" },
];

export function UsersFiltersTSX() {
  const { filters, setFilters, clearAllFilters } = useUsersFilters();

  const hasActiveFilters = Boolean(
    filters.search ||
      filters.startDate ||
      filters.endDate ||
      filters.orderBy ||
      filters.role ||
      filters.isActive
  );

  return (
    <ListFilterBar
      search={filters.search}
      onSearchChange={(val) => setFilters({ search: val })}
      searchPlaceholder="Pesquisar utilizadores..."
      filters={[
        {
          key: "role",
          label: "Cargo",
          icon: "Shield",
          options: ROLE_OPTIONS,
          value: filters.role,
          onChange: (val) => setFilters({ role: val }),
        },
        {
          key: "isActive",
          label: "Estado",
          icon: "CircleDot",
          options: STATUS_OPTIONS,
          value: filters.isActive,
          onChange: (val) => setFilters({ isActive: val }),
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
      onApplyBatch={(patch) => setFilters(patch as any)}
      onClearAll={clearAllFilters}
      hasActiveFilters={hasActiveFilters}
    />
  );
}
