"use client";

import { DatePicker } from "@/components/ui/date-picker";
import { Button } from "@/components/ui/button";
import { SearchHandlerWrapper } from "@/components/common";
import { FilterPopover } from "./filter-popover";
import type { ListFilterBarProps } from "./types";
import { Icon } from "@/components/common";

interface DesktopFilterBarProps extends ListFilterBarProps {
  localSearch: string;
  setLocalSearch: (value: string) => void;
}

/**
 * Vista Desktop da Barra de Filtros (`hidden sm:flex`), padrão mindschool-frontend:
 * Apresenta pesquisa, popovers inline de filtros, ordenação separada ("Ordenar por" + "Ordem"),
 * controlos adicionais e selectores de datas lado a lado.
 */
export function DesktopFilterBar({
  localSearch,
  setLocalSearch,
  searchPlaceholder = "Pesquisar...",
  searchable = true,
  filters = [],
  sorts = [],
  orderBy,
  orderDirection,
  onSortChange,
  showDateRange = false,
  dateLabel = "Data",
  startDate,
  endDate,
  onDateRangeChange,
  extraControls,
  onClearAll,
  hasActiveFilters,
}: DesktopFilterBarProps) {
  const effectiveDirection = orderDirection || "desc";

  return (
    <div className="hidden sm:flex sm:flex-col gap-3">
      <div className="flex flex-row flex-wrap items-center gap-2.5">
        {searchable && (
          <SearchHandlerWrapper
            search={localSearch}
            setSearch={setLocalSearch}
            className="w-auto min-w-64 flex-1"
            placeholder={searchPlaceholder}
          />
        )}

        {filters.map((def) => (
          <FilterPopover
            key={def.key}
            icon={def.icon}
            label={def.label}
            options={def.options}
            selectionMode={def.selectionMode}
            searchableOptions={def.searchableOptions}
            value={def.value || null}
            onChange={(v) => def.onChange(v ?? null)}
          />
        ))}

        {sorts.length > 0 && onSortChange && (
          <>
            <FilterPopover
              icon="List"
              label="Ordenar por"
              options={sorts.map((s) => ({ value: s.value, label: s.label }))}
              value={orderBy || null}
              onChange={(v) => {
                if (v) {
                  onSortChange(v, effectiveDirection);
                } else {
                  onSortChange(null, null);
                }
              }}
            />
            <FilterPopover
              icon="ArrowDownUp"
              label="Ordem"
              options={[
                { value: "asc", label: "Crescente" },
                { value: "desc", label: "Decrescente" },
              ]}
              value={orderBy ? effectiveDirection : null}
              onChange={(v) => {
                if (v) {
                  onSortChange(orderBy || sorts[0]?.value || "createdAt", v as "asc" | "desc");
                }
              }}
            />
          </>
        )}

        {extraControls}

        {hasActiveFilters && onClearAll && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClearAll}
            className="h-10 gap-1.5"
          >
            <Icon name="RotateCcw" className="w-3.5 h-3.5" />
            Limpar
          </Button>
        )}
      </div>

      {showDateRange && onDateRangeChange && (
        <div className="flex flex-row flex-wrap items-center gap-2.5">
          <DatePicker
            value={startDate ? new Date(`${startDate}T00:00:00`) : undefined}
            onChange={(_, formatted) =>
              onDateRangeChange(formatted ?? null, endDate ?? null)
            }
            placeholder={`${dateLabel}: depois de..`}
            className="w-max min-w-[175px]"
            disabledDates={undefined}
          />
          <DatePicker
            value={endDate ? new Date(`${endDate}T00:00:00`) : undefined}
            onChange={(_, formatted) =>
              onDateRangeChange(startDate ?? null, formatted ?? null)
            }
            placeholder={`${dateLabel}: antes de..`}
            className="w-max min-w-[175px]"
            disabledDates={undefined}
          />
        </div>
      )}
    </div>
  );
}

