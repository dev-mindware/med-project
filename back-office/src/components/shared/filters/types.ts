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
  selectionMode?: "single" | "multi";
  searchableOptions?: boolean;
  onChange: (value: string | null) => void;
}

export interface SortOption {
  value: string;
  label: string;
}

export interface ListFilterBarProps {
  /** Valor actual da pesquisa (sincronizado com URL) */
  search?: string | null;
  onSearchChange?: (value: string | null) => void;
  searchPlaceholder?: string;
  searchable?: boolean;

  /** Popovers de filtro (padrão mindschool-frontend) */
  filters?: FilterDef[];

  /** Ordenação separada: "Ordenar por" + "Ordem" (Crescente / Decrescente) */
  sorts?: SortOption[];
  orderBy?: string | null;
  orderDirection?: "asc" | "desc" | null;
  onSortChange?: (orderBy: string | null, orderDirection: "asc" | "desc" | null) => void;

  /** Intervalo de datas (startDate / endDate em YYYY-MM-DD) */
  showDateRange?: boolean;
  dateLabel?: string;
  startDate?: string | null;
  endDate?: string | null;
  onDateRangeChange?: (startDate: string | null, endDate: string | null) => void;

  /** Controlos adicionais (ex.: PaginatedSelect para criador/evento ou Input de texto) */
  extraControls?: ReactNode;
  mobileExtraControls?: ReactNode;
  extraActiveCount?: number;

  /** Actualização em lote (usada pelo MobileFilterSheet para aplicar vários filtros numa única escrita na URL) */
  onApplyBatch?: (patch: Record<string, string | null>) => void;

  /** Acção global de limpeza */
  onClearAll?: () => void;
  hasActiveFilters?: boolean;
}

export const normalizeFilterText = (text: string): string =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export const parseMultiFilterValues = (raw: string | null | undefined): string[] =>
  (raw ?? "")
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);

export const toggleMultiFilterValue = (
  raw: string | null | undefined,
  value: string
): string => {
  const current = parseMultiFilterValues(raw);
  const exists = current.includes(value);
  const next = exists ? current.filter((v) => v !== value) : [...current, value];
  return next.join(",");
};
