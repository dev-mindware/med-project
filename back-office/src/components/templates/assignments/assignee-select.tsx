"use client";

import { useState } from "react";
import { displayRoleLabel } from "@/components/common/badges";
import { PaginatedSelect } from "@/components/shared";
import { usePagination } from "@/hooks/common";
import type { UserResponse } from "@/types";

interface AssigneeSelectProps {
  value?: string | null;
  onChange: (userId: string) => void;
  label?: string;
  placeholder?: string;
  className?: string;
  /** Opção de valor vazio, usada nos filtros. */
  allLabel?: string;
  /** Utilizador que não pode ser escolhido (o responsável actual). */
  excludeId?: string;
}

/** Escolha de utilizador activo, com todas as páginas acessíveis. */
export function AssigneeSelect({
  value,
  onChange,
  label,
  placeholder = "Seleccione um utilizador...",
  className,
  allLabel,
  excludeId,
}: AssigneeSelectProps) {
  const [page, setPage] = useState(1);
  const [picked, setPicked] = useState<{ label: string; value: string }>();

  const {
    data: users,
    totalPages,
    isLoading,
  } = usePagination<UserResponse>({
    endpoint: "/users",
    queryKey: ["users-lookup-all"],
    queryParams: { page, limit: 50, isActive: "true" },
    staleTime: 5 * 60 * 1000,
    prefetchNextPage: false,
  });

  const options = users
    .filter((u) => u.id !== excludeId)
    .map((u) => ({
      label: u.role ? `${u.name} (${displayRoleLabel(u.role)})` : u.name,
      value: u.id,
    }));

  // Mantém visível o nome escolhido quando se muda de página na lista
  if (
    value &&
    picked?.value === value &&
    !options.some((o) => o.value === value)
  ) {
    options.unshift(picked);
  }

  return (
    <PaginatedSelect
      label={label}
      options={
        allLabel ? [{ label: allLabel, value: "" }, ...options] : options
      }
      value={allLabel ? value : value || undefined}
      onChange={(id) => {
        setPicked(options.find((o) => o.value === id));
        onChange(id);
      }}
      isLoading={isLoading}
      pagination={{ page, totalPages: totalPages || 1 }}
      onPageChange={setPage}
      placeholder={placeholder}
      className={className}
    />
  );
}
