"use client";

import { useMemo, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/common";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import {
  parseMultiFilterValues,
  toggleMultiFilterValue,
  type FilterOption,
} from "@/components/common/data-list/types";
import { normalize } from "@/utils/normalize-string";
import { icons } from "lucide-react";

interface FilterPopoverProps {
  label: string;
  icon: keyof typeof icons;
  options: FilterOption[];
  value?: string | null;
  selectionMode?: "single" | "multi";
  searchableOptions?: boolean;
  onChange: (value?: string | null) => void;
}

export function FilterPopover({
  label,
  icon,
  options,
  value,
  selectionMode = "single",
  searchableOptions,
  onChange,
}: FilterPopoverProps) {
  const [query, setQuery] = useState("");
  const showSearch = searchableOptions ?? options.length > 8;
  const selectedSet = useMemo(
    () =>
      selectionMode === "multi"
        ? new Set(parseMultiFilterValues(value))
        : new Set(value ? [value] : []),
    [selectionMode, value]
  );

  const visibleOptions = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return options;
    return options.filter((opt) => normalize(opt.label).includes(q));
  }, [options, query]);

  const activeCount = selectedSet.size;

  return (
    <Popover onOpenChange={(open) => !open && setQuery("")}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          size="sm"
          variant={activeCount > 0 ? "default" : "outline"}
          className="w-full h-10 gap-2 sm:w-auto"
        >
          <Icon name={icon} className="w-4 h-4" />
          <span>{label}</span>
          {activeCount > 1 && (
            <span className="rounded-full bg-primary-foreground/20 px-1.5 text-xs font-semibold">
              {activeCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-60 space-y-2 p-2.5">
        <div className="flex items-center justify-between px-1">
          <p className="text-sm font-medium">
            Seleccionar {label.toLowerCase()}
          </p>
          {activeCount > 0 && (
            <button
              type="button"
              onClick={() => onChange(null)}
              className="text-xs text-muted-foreground hover:text-destructive cursor-pointer"
            >
              Limpar
            </button>
          )}
        </div>
        {showSearch && (
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Pesquisar ${label.toLowerCase()}...`}
            className="h-8 sm:min-h-8 text-xs"
          />
        )}
        <div className="max-h-60 overflow-y-auto space-y-0.5 pr-0.5">
          {visibleOptions.map((opt) => {
            const isChecked = selectedSet.has(opt.value);
            return (
              <div
                key={opt.value}
                className="flex items-center gap-2 p-1.5 rounded-xs hover:bg-muted"
              >
                <Checkbox
                  id={`${label}-${opt.value}`}
                  checked={isChecked}
                  onCheckedChange={(checked) => {
                    if (selectionMode === "multi") {
                      const next = toggleMultiFilterValue(value, opt.value);
                      onChange(next || null);
                    } else {
                      onChange(checked ? opt.value : null);
                    }
                  }}
                />
                <label
                  htmlFor={`${label}-${opt.value}`}
                  className="text-sm cursor-pointer flex-1 truncate"
                >
                  {opt.label}
                </label>
              </div>
            );
          })}
          {visibleOptions.length === 0 && (
            <p className="py-2 text-center text-xs text-muted-foreground">
              Sem opções correspondentes.
            </p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
