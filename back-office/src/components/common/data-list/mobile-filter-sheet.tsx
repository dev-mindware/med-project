"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Icon, SearchHandlerWrapper } from "@/components/common";
import { cn } from "@/lib/utils";
import { normalize } from "@/utils/normalize-string";
import {
  parseMultiFilterValues,
  toggleMultiFilterValue,
  type ListFilterBarProps,
} from "./types";

interface MobileFilterSheetProps extends ListFilterBarProps {
  localSearch: string;
  setLocalSearch: (value: string) => void;
}

/**
 * Vista Mobile da Barra de Filtros (`sm:hidden`), copiada do `mindschool-frontend`:
 * Apresenta pesquisa + botão gatilho compacto com contador e abre um Bottom Sheet Drawer
 * com separação entre estado de rascunho (`draft`) e filtros aplicados (`applied`).
 */
export function MobileFilterSheet({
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
  mobileExtraControls,
  extraControls,
  extraActiveCount = 0,
  toolbar,
  onApplyBatch,
  onClearAll,
}: MobileFilterSheetProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [optionQueries, setOptionQueries] = useState<Record<string, string>>(
    {}
  );

  const extra = mobileExtraControls ?? extraControls;
  const hasSheetControls =
    filters.length + sorts.length + (showDateRange ? 1 : 0) + (extra ? 1 : 0) >
    0;

  const buildCurrentDraft = () => {
    const next: Record<string, string> = {
      __orderBy: orderBy || "",
      __orderDirection: orderDirection || "asc",
      __startDate: startDate || "",
      __endDate: endDate || "",
    };
    for (const def of filters) next[def.key] = def.value || "";
    return next;
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      setDraft(buildCurrentDraft());
      setOptionQueries({});
    }
    setOpen(nextOpen);
  };

  const handleResetDraft = () => {
    const empty: Record<string, string> = {
      __orderBy: "",
      __orderDirection: "asc",
      __startDate: "",
      __endDate: "",
    };
    for (const def of filters) empty[def.key] = "";
    setDraft(empty);
  };

  const handleApplyDraft = () => {
    if (onApplyBatch) {
      const patch: Record<string, string | null> = {};
      for (const def of filters) {
        const nextVal = draft[def.key] || null;
        const curVal = def.value || null;
        if (nextVal !== curVal) {
          patch[def.key] = nextVal;
        }
      }
      if (sorts.length > 0) {
        const nextOrderBy = draft.__orderBy || null;
        const nextDir = nextOrderBy
          ? ((draft.__orderDirection as "asc" | "desc") || "asc")
          : null;
        if (
          nextOrderBy !== (orderBy || null) ||
          nextDir !== (orderDirection || null)
        ) {
          patch.orderBy = nextOrderBy;
          patch.orderDirection = nextDir;
        }
      }
      if (showDateRange) {
        const nextStart = draft.__startDate || null;
        const nextEnd = draft.__endDate || null;
        if (nextStart !== (startDate || null)) patch.startDate = nextStart;
        if (nextEnd !== (endDate || null)) patch.endDate = nextEnd;
      }
      if (Object.keys(patch).length > 0) {
        onApplyBatch(patch);
      }
      setOpen(false);
      return;
    }

    for (const def of filters) {
      const nextVal = draft[def.key] || null;
      const curVal = def.value || null;
      if (nextVal !== curVal) def.onChange(nextVal);
    }

    if (onSortChange) {
      const nextOrderBy = draft.__orderBy || null;
      const nextDir = nextOrderBy
        ? ((draft.__orderDirection as "asc" | "desc") || "asc")
        : null;
      if (
        nextOrderBy !== (orderBy || null) ||
        nextDir !== (orderDirection || null)
      ) {
        onSortChange(nextOrderBy, nextDir);
      }
    }

    if (showDateRange && onDateRangeChange) {
      const nextStart = draft.__startDate || null;
      const nextEnd = draft.__endDate || null;
      if (nextStart !== (startDate || null) || nextEnd !== (endDate || null)) {
        onDateRangeChange(nextStart, nextEnd);
      }
    }

    setOpen(false);
  };

  const draftActiveCount = Object.entries(draft).filter(
    ([k, v]) => k !== "__orderDirection" && Boolean(v)
  ).length;

  const appliedSheetCount =
    filters.filter((def) => Boolean(def.value)).length +
    (startDate ? 1 : 0) +
    (endDate ? 1 : 0) +
    (orderBy ? 1 : 0) +
    extraActiveCount;

  return (
    <>
      <div className="flex flex-col gap-2.5 sm:hidden">
        <div className="flex items-center gap-2">
          {searchable && (
            <SearchHandlerWrapper
              search={localSearch}
              setSearch={setLocalSearch}
              className="flex-1 min-w-0"
              placeholder={searchPlaceholder}
            />
          )}
          {hasSheetControls && (
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(true)}
              className={cn(
                "min-h-11 h-11 shrink-0 gap-2 rounded-xs px-3.5 font-medium",
                !searchable && "w-full justify-between"
              )}
            >
              <span className="flex items-center gap-2">
                <Icon name="SlidersHorizontal" className="size-4 text-primary" />
                <span>Filtros</span>
              </span>
              {appliedSheetCount > 0 && (
                <span className="flex size-5 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                  {appliedSheetCount}
                </span>
              )}
            </Button>
          )}
        </div>
        {toolbar && <div className="w-full [&>*]:w-full">{toolbar}</div>}
      </div>

      {hasSheetControls && (
        <Sheet open={open} onOpenChange={handleOpenChange}>
          <SheetContent
            side="bottom"
            onOpenAutoFocus={(e) => e.preventDefault()}
            className="max-h-[88dvh] flex flex-col gap-0 p-0 rounded-t-xs border-t sm:hidden"
          >
            <div className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full bg-muted-foreground/25" />
            <SheetHeader className="flex flex-row items-center justify-between border-b px-4 py-2 space-y-0">
              <button
                type="button"
                onClick={handleResetDraft}
                disabled={draftActiveCount === 0}
                className="inline-flex min-h-11 items-center px-2 -ml-2 text-xs font-medium text-destructive transition-opacity hover:underline disabled:opacity-40"
              >
                Repor
              </button>
              <SheetTitle className="text-base font-semibold text-foreground">
                Filtros
              </SheetTitle>
              <div className="w-11" aria-hidden="true" />
            </SheetHeader>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 space-y-5">
              {/* Intervalos de Datas */}
              {showDateRange && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-foreground">
                    {dateLabel}
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    <DatePicker
                      value={
                        draft.__startDate
                          ? new Date(`${draft.__startDate}T00:00:00`)
                          : undefined
                      }
                      onChange={(_, formatted) =>
                        setDraft((prev) => ({
                          ...prev,
                          __startDate: formatted || "",
                        }))
                      }
                      placeholder="De..."
                      className="w-full"
                      disabledDates={undefined}
                    />
                    <DatePicker
                      value={
                        draft.__endDate
                          ? new Date(`${draft.__endDate}T00:00:00`)
                          : undefined
                      }
                      onChange={(_, formatted) =>
                        setDraft((prev) => ({
                          ...prev,
                          __endDate: formatted || "",
                        }))
                      }
                      placeholder="Até..."
                      className="w-full"
                      disabledDates={undefined}
                    />
                  </div>
                </div>
              )}

              {/* Controlos adicionais */}
              {extra && <div className="space-y-3">{extra}</div>}

              {/* Filtros de Categoria / Estado (Única ou Múltipla, com pesquisa opcional) */}
              {filters.map((def) => {
                const rawDraftVal = draft[def.key] ?? "";
                const isMulti = def.selectionMode === "multi";
                const selectedSet = isMulti
                  ? new Set(parseMultiFilterValues(rawDraftVal))
                  : new Set(rawDraftVal ? [rawDraftVal] : []);
                const showSearch = def.searchableOptions ?? def.options.length > 8;
                const query = optionQueries[def.key] ?? "";
                const normalizedQuery = normalize(query.trim());
                const visibleOptions = normalizedQuery
                  ? def.options.filter((opt) =>
                      normalize(opt.label).includes(normalizedQuery)
                    )
                  : def.options;

                return (
                  <div key={def.key} className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                        <Icon
                          name={def.icon}
                          className="size-3.5 text-muted-foreground"
                        />
                        <span>{def.label}</span>
                        {isMulti && selectedSet.size > 0 && (
                          <span className="rounded-full bg-primary/15 px-1.5 py-0.5 text-xs font-semibold text-primary">
                            {selectedSet.size}
                          </span>
                        )}
                      </p>
                      {selectedSet.size > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({ ...prev, [def.key]: "" }))
                          }
                          className="inline-flex min-h-9 items-center px-2 text-xs text-muted-foreground hover:text-destructive"
                        >
                          Limpar
                        </button>
                      )}
                    </div>

                    {showSearch && (
                      <Input
                        type="search"
                        value={query}
                        onChange={(e) =>
                          setOptionQueries((prev) => ({
                            ...prev,
                            [def.key]: e.target.value,
                          }))
                        }
                        placeholder={`Pesquisar em ${def.label.toLowerCase()}...`}
                        startIcon="Search"
                        className="w-full"
                      />
                    )}

                    {isMulti ? (
                      <div className="divide-y divide-border/60 rounded-xs border border-border bg-card">
                        {visibleOptions.map((opt) => {
                          const active = selectedSet.has(opt.value);
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              aria-pressed={active}
                              onClick={() =>
                                setDraft((prev) => ({
                                  ...prev,
                                  [def.key]: toggleMultiFilterValue(
                                    prev[def.key],
                                    opt.value
                                  ),
                                }))
                              }
                              className="flex min-h-11 w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left text-sm font-medium text-foreground transition-colors hover:bg-muted/40"
                            >
                              <span className="truncate">{opt.label}</span>
                              <span
                                aria-hidden="true"
                                className={cn(
                                  "inline-flex size-5 shrink-0 items-center justify-center rounded-[4px] border transition-colors",
                                  active
                                    ? "border-primary bg-primary text-primary-foreground"
                                    : "border-input bg-background"
                                )}
                              >
                                {active && (
                                  <Icon name="Check" className="size-3.5" />
                                )}
                              </span>
                            </button>
                          );
                        })}
                        {visibleOptions.length === 0 && (
                          <p className="px-3.5 py-3 text-center text-xs text-muted-foreground">
                            Nenhuma opção encontrada.
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {visibleOptions.map((opt) => {
                          const active = selectedSet.has(opt.value);
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() =>
                                setDraft((prev) => ({
                                  ...prev,
                                  [def.key]: active ? "" : opt.value,
                                }))
                              }
                              className={cn(
                                "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition-colors",
                                active
                                  ? "border-foreground bg-foreground text-background"
                                  : "border-border bg-background text-foreground hover:bg-muted/60"
                              )}
                            >
                              <span>{opt.label}</span>
                              {active && (
                                <Icon name="Check" className="size-3.5" />
                              )}
                            </button>
                          );
                        })}
                        {visibleOptions.length === 0 && (
                          <p className="py-1 text-xs text-muted-foreground">
                            Nenhuma opção encontrada.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Ordenação (Radio List estilo Sort Sheet) */}
              {sorts.length > 0 && onSortChange && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-foreground">
                      Ordenar por
                    </p>
                    {draft.__orderBy && (
                      <div className="inline-flex rounded-xs border border-border p-0.5 bg-muted/30">
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              __orderDirection: "asc",
                            }))
                          }
                          className={cn(
                            "min-h-9 px-3 py-1 text-xs font-medium rounded-xs transition-colors",
                            draft.__orderDirection === "asc"
                              ? "bg-background text-foreground shadow-2xs"
                              : "text-muted-foreground"
                          )}
                        >
                          Crescente
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              __orderDirection: "desc",
                            }))
                          }
                          className={cn(
                            "min-h-9 px-3 py-1 text-xs font-medium rounded-xs transition-colors",
                            draft.__orderDirection === "desc"
                              ? "bg-background text-foreground shadow-2xs"
                              : "text-muted-foreground"
                          )}
                        >
                          Decrescente
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="divide-y divide-border/60 rounded-xs border border-border bg-card">
                    {sorts.map((s) => {
                      const isSelected = draft.__orderBy === s.value;
                      return (
                        <button
                          key={s.value}
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              __orderBy: isSelected ? "" : s.value,
                            }))
                          }
                          className="flex min-h-11 w-full items-center justify-between px-3.5 py-2.5 text-left text-sm font-medium text-foreground transition-colors hover:bg-muted/40"
                        >
                          <span>{s.label}</span>
                          <span
                            className={cn(
                              "flex size-5 items-center justify-center rounded-full border",
                              isSelected
                                ? "border-[6px] border-foreground"
                                : "border-muted-foreground/40"
                            )}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="shrink-0 border-t bg-background px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] flex flex-col gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  handleResetDraft();
                  if (onClearAll) {
                    onClearAll();
                    setOpen(false);
                  }
                }}
                disabled={draftActiveCount === 0 && appliedSheetCount === 0}
                className="h-11 w-full rounded-xs text-sm font-medium"
              >
                Limpar tudo
              </Button>
              <Button
                type="button"
                onClick={handleApplyDraft}
                className="h-11 w-full rounded-xs text-sm font-semibold"
              >
                {draftActiveCount > 0
                  ? `Aplicar (${draftActiveCount})`
                  : "Aplicar"}
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      )}
    </>
  );
}

