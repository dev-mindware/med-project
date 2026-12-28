"use client";

import { DatePicker } from "@/components/ui/date-picker";
import { SearchHandlerWrapper } from "@/components/common";
import { FilterPopover } from "@/components/shared/filters/filter-popover";
import type { ListFilterBarProps } from "./types";

interface DesktopFilterBarProps extends ListFilterBarProps {
  localSearch: string;
  setLocalSearch: (value: string) => void;
}

/**
 * Vista Desktop da Barra de Filtros (`hidden sm:flex`), copiada do `mindschool-frontend`:
 * Apresenta pesquisa, popovers inline de filtros/ordenação e selectores de datas lado a lado.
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
  toolbar,
}: DesktopFilterBarProps) {
  const effectiveDirection = orderDirection || "asc";

  return (
    <>
      <div className="hidden sm:flex sm:flex-row sm:flex-wrap sm:items-center gap-3">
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
                  onSortChange(v, orderDirection || "asc");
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
                  onSortChange(
                    orderBy || sorts[0]?.value || "createdAt",
                    v as "asc" | "desc"
                  );
                } else if (orderBy) {
                  onSortChange(null, null);
                }
              }}
            />
          </>
        )}
        {extraControls}
        {toolbar && <div>{toolbar}</div>}
      </div>

      {showDateRange && onDateRangeChange && (
        <div className="hidden sm:flex flex-row gap-3 flex-wrap">
          <div className="flex flex-row gap-3">
            <DatePicker
              value={startDate ? new Date(`${startDate}T00:00:00`) : undefined}
              onChange={(_, formatted) =>
                onDateRangeChange(formatted ?? null, endDate ?? null)
              }
              placeholder={`${dateLabel}: depois de..`}
              className="w-max"
              disabledDates={undefined}
            />
            <DatePicker
              value={endDate ? new Date(`${endDate}T00:00:00`) : undefined}
              onChange={(_, formatted) =>
                onDateRangeChange(startDate ?? null, formatted ?? null)
              }
              placeholder={`${dateLabel}: antes de..`}
              className="w-max"
              disabledDates={undefined}
            />
          </div>
        </div>
      )}
    </>
  );
}

