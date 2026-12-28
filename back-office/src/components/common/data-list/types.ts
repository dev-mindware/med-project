import type { ReactNode } from "react";
import type { icons } from "lucide-react";

export interface FilterOption {
  value: string;
  label: string;
}

export interface FilterDef {
  key: string;
  label: string;
  icon: keyof typeof icons;
  options: FilterOption[];
  value: string | null | undefined;
  /** Modo de selecção: único (padrão) ou múltiplo (checkbox). */
  selectionMode?: "single" | "multi";
  /** Activa caixa de pesquisa interna para opções (por omissão activo quando há > 8 opções). */
  searchableOptions?: boolean;
  onChange: (value: string | null) => void;
}

export interface SortOption {
  value: string;
  label: string;
}

export interface ListFilterBarProps {
  prefix?: string;
  search?: string | null;
  onSearchChange?: (value: string | null) => void;
  searchPlaceholder?: string;
  searchable?: boolean;

  filters?: FilterDef[];

  sorts?: SortOption[];
  orderBy?: string | null;
  orderDirection?: "asc" | "desc" | null;
  onSortChange?: (
    orderBy: string | null,
    orderDirection: "asc" | "desc" | null
  ) => void;

  showDateRange?: boolean;
  dateLabel?: string;
  startDate?: string | null;
  endDate?: string | null;
  onDateRangeChange?: (
    startDate: string | null,
    endDate: string | null
  ) => void;

  /** Controlos adicionais (ex.: PaginatedSelect para criador/evento ou Input de texto) */
  extraControls?: ReactNode;
  mobileExtraControls?: ReactNode;
  extraActiveCount?: number;
  toolbar?: ReactNode;

  /** Actualização em lote (usada pelo MobileFilterSheet ao clicar em Aplicar) */
  onApplyBatch?: (patch: Record<string, string | null>) => void;

  /** Limpeza global de filtros */
  onClearAll?: () => void;
  hasActiveFilters?: boolean;

  /** Contadores opcionais mostrados ao lado de "Limpar filtros (N)" */
  shown?: number;
  total?: number;
}

/** Separa valores multi-selecionados serializados na URL por vírgula. */
export const parseMultiFilterValues = (
  raw: string | null | undefined
): string[] =>
  (raw ?? "")
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);

/** Alterna um valor numa lista multi-selecionada serializada por vírgula. */
export const toggleMultiFilterValue = (
  raw: string | null | undefined,
  value: string
): string => {
  const current = parseMultiFilterValues(raw);
  const exists = current.includes(value);
  const next = exists
    ? current.filter((v) => v !== value)
    : [...current, value];
  return next.join(",");
};

export const formatIsoDate = (d: Date) => d.toISOString().slice(0, 10);

