"use client";

import { useCallback, useEffect, useState } from "react";
import { useDebouncedCallback } from "use-debounce";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/common";
import { DesktopFilterBar } from "./desktop-filter-bar";
import { MobileFilterSheet } from "./mobile-filter-sheet";
import { MobileToolbarFiltersSheet } from "./mobile-toolbar-filters-sheet";
import {
  formatIsoDate,
  parseMultiFilterValues,
  toggleMultiFilterValue,
  type FilterDef,
  type FilterOption,
  type ListFilterBarProps,
  type SortOption,
} from "./types";

export {
  DesktopFilterBar,
  MobileFilterSheet,
  MobileToolbarFiltersSheet,
  formatIsoDate,
  parseMultiFilterValues,
  toggleMultiFilterValue,
};
export type { FilterDef, FilterOption, ListFilterBarProps, SortOption };

/**
 * Barra de filtros padrão MindSchool / MindGest:
 * - Mobile (`sm:hidden`): `MobileFilterSheet` (pesquisa + botão gatilho + Bottom Sheet Drawer com estado draft).
 * - Desktop (`hidden sm:flex`): `DesktopFilterBar` (pesquisa + popovers inline + ordenação separada + datas).
 * - Linha de limpeza dedicada (`Limpar filtros (N)`) sempre visível em Desktop e Mobile quando há filtros activos.
 */
export function ListFilterBar(props: ListFilterBarProps) {
  const {
    prefix = "list",
    search = "",
    onSearchChange,
    filters = [],
    orderBy,
    startDate,
    endDate,
    extraActiveCount = 0,
    onClearAll,
    hasActiveFilters,
    shown,
    total,
  } = props;

  const [localSearch, setLocalSearch] = useState(search || "");

  const debouncedPushSearch = useDebouncedCallback((value: string) => {
    if (!onSearchChange) return;
    onSearchChange(value.trim() ? value : null);
  }, 350);

  // Sincroniza o input se a URL mudar externamente (ex.: limpar filtros)
  useEffect(() => {
    debouncedPushSearch.cancel();
    setLocalSearch(search || "");
  }, [search, debouncedPushSearch]);

  const handleLocalSearchChange = useCallback(
    (value: string) => {
      setLocalSearch(value);
      debouncedPushSearch(value);
    },
    [debouncedPushSearch]
  );

  const handleClearAll = useCallback(() => {
    debouncedPushSearch.cancel();
    setLocalSearch("");
    onClearAll?.();
  }, [debouncedPushSearch, onClearAll]);

  const computedActiveCount =
    filters.filter((def) => Boolean(def.value)).length +
    (search?.trim() ? 1 : 0) +
    (orderBy ? 1 : 0) +
    (startDate ? 1 : 0) +
    (endDate ? 1 : 0) +
    extraActiveCount;

  const activeCount =
    computedActiveCount > 0
      ? computedActiveCount
      : hasActiveFilters
        ? 1
        : 0;

  return (
    <div
      className="w-full flex flex-col gap-3 px-2 sm:px-0 mb-6"
      data-tour={`${prefix}-filters`}
    >
      <MobileFilterSheet
        {...props}
        onClearAll={onClearAll ? handleClearAll : undefined}
        localSearch={localSearch}
        setLocalSearch={handleLocalSearchChange}
      />
      <DesktopFilterBar
        {...props}
        onClearAll={onClearAll ? handleClearAll : undefined}
        localSearch={localSearch}
        setLocalSearch={handleLocalSearchChange}
      />

      {activeCount > 0 && onClearAll && (
        <div className="flex flex-wrap items-center gap-3 justify-between sm:justify-start">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleClearAll}
            className="min-h-11 sm:min-h-0 sm:h-9 text-xs text-destructive hover:text-destructive"
          >
            <Icon name="X" className="w-3.5 h-3.5 mr-1.5" />
            Limpar filtros ({activeCount})
          </Button>
          {total !== undefined && shown !== undefined && (
            <span className="text-xs text-muted-foreground">
              {shown} de {total} registos
            </span>
          )}
        </div>
      )}
    </div>
  );
}

