"use client";

import { useState } from "react";
import { ListFilterBar, PaginatedSelect } from "@/components/shared";
import { useAuditLogsFilters } from "@/hooks/audit-logs-filters";
import { usePagination } from "@/hooks/common";
import { UserResponse } from "@/types";

const ACTION_OPTIONS = [
  { label: "Criação", value: "CREATE" },
  { label: "Actualização", value: "UPDATE" },
  { label: "Eliminação", value: "DELETE" },
  { label: "Login", value: "LOGIN" },
  { label: "Outra acção", value: "OTHER" },
];

const ENTITY_OPTIONS = [
  { label: "Entrada", value: "Entry" },
  { label: "Topónimo", value: "Toponym" },
  { label: "Antropónimo", value: "Anthroponym" },
  { label: "Estrangeirismo", value: "Foreignism" },
  { label: "Neologismo", value: "Neologism" },
  { label: "VOLNA", value: "VolnaTerm" },
  { label: "VONALP", value: "Vonalp" },
  { label: "Utilizador", value: "User" },
  { label: "Publicação", value: "BlogPost" },
  { label: "Evento", value: "Event" },
  { label: "Inscrição em evento", value: "EventRegistration" },
  { label: "Multimédia", value: "MediaAsset" },
  { label: "Autenticação", value: "Auth" },
];

const SORT_OPTIONS = [{ label: "Data do registo", value: "createdAt" }];

export function AuditLogsFilters() {
  const { filters, setFilters, clearAllFilters } = useAuditLogsFilters();
  const [usersPage, setUsersPage] = useState(1);

  const {
    data: users,
    totalPages: usersTotalPages,
    isLoading: isLoadingUsers,
  } = usePagination<UserResponse>({
    endpoint: "/users",
    queryKey: ["users-lookup"],
    queryParams: { page: usersPage, limit: 10 },
    staleTime: 10 * 60 * 1000,
    prefetchNextPage: false,
  });

  const usersOptions = users.map((u) => ({ label: u.name, value: u.id }));

  const hasActiveFilters = Boolean(
    filters.actorId ||
      filters.action ||
      filters.entity ||
      filters.search ||
      filters.startDate ||
      filters.endDate ||
      filters.orderBy
  );

  const extraControls = (
    <PaginatedSelect
      options={[{ label: "Todos os actores", value: "" }, ...usersOptions]}
      value={filters.actorId}
      onChange={(val) => setFilters({ actorId: val || null })}
      isLoading={isLoadingUsers}
      pagination={{ page: usersPage, totalPages: usersTotalPages || 1 }}
      onPageChange={setUsersPage}
      placeholder="Actor..."
      className="w-full sm:w-[165px]"
    />
  );

  return (
    <ListFilterBar
      search={filters.search}
      onSearchChange={(val) => setFilters({ search: val })}
      searchPlaceholder="Pesquisar logs por acção ou entidade..."
      filters={[
        {
          key: "action",
          label: "Acção",
          icon: "Zap",
          options: ACTION_OPTIONS,
          value: filters.action,
          onChange: (val) => setFilters({ action: val }),
        },
        {
          key: "entity",
          label: "Entidade",
          icon: "Box",
          options: ENTITY_OPTIONS,
          value: filters.entity,
          searchableOptions: true,
          onChange: (val) => setFilters({ entity: val }),
        },
      ]}
      sorts={SORT_OPTIONS}
      orderBy={filters.orderBy}
      orderDirection={filters.orderDirection}
      onSortChange={(orderBy, orderDirection) =>
        setFilters({ orderBy, orderDirection })
      }
      showDateRange
      dateLabel="Registo"
      startDate={filters.startDate}
      endDate={filters.endDate}
      onDateRangeChange={(startDate, endDate) =>
        setFilters({ startDate, endDate })
      }
      extraControls={extraControls}
      extraActiveCount={filters.actorId ? 1 : 0}
      onApplyBatch={(patch) => setFilters(patch as any)}
      onClearAll={clearAllFilters}
      hasActiveFilters={hasActiveFilters}
    />
  );
}
