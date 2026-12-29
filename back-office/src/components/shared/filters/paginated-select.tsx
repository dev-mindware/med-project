"use client";

import { useId } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";

interface Option {
  label: string;
  value: string;
}

interface Pagination {
  page: number;
  totalPages: number;
}

interface PaginatedSelectProps {
  options: Option[];
  value?: string | null;
  onChange: (value: string) => void;
  isLoading?: boolean;
  pagination: Pagination;
  onPageChange: (page: number) => void;
  placeholder?: string;
  className?: string;
  label?: string;
  error?: string;
  disabled?: boolean;
}

export function PaginatedSelect({
  options,
  value,
  onChange,
  isLoading,
  pagination,
  onPageChange,
  placeholder = "Seleccionar...",
  className,
  label,
  error,
  disabled,
}: PaginatedSelectProps) {
  const id = useId();
  const handlePrevious = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (pagination.page > 1) {
      onPageChange(pagination.page - 1);
    }
  };

  const handleNext = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (pagination.page < pagination.totalPages) {
      onPageChange(pagination.page + 1);
    }
  };

  const internalValue = value === "" || value === null ? "__EMPTY__" : value;

  const handleValueChange = (val: string) => {
    onChange(val === "__EMPTY__" ? "" : val);
  };

  const selectedLabel = options.find((o) => (o.value === "" ? "__EMPTY__" : o.value) === internalValue)?.label;

  return (
    <div className="flex flex-col gap-1.5">
      {label && <Label htmlFor={id} className="text-sm font-medium">{label}</Label>}
      <Select value={internalValue} onValueChange={handleValueChange} disabled={disabled}>
        <SelectTrigger
          id={id}
          aria-label={label ? undefined : placeholder}
          className={cn("w-[200px]", className)}
        >
          {isLoading && !value ? (
            <Skeleton className="h-4 w-24" />
          ) : selectedLabel ? (
            <span className="truncate block max-w-full" title={selectedLabel}>
              {selectedLabel}
            </span>
          ) : (
            <SelectValue placeholder={placeholder} />
          )}
        </SelectTrigger>
        <SelectContent>
          {isLoading ? (
            <div className="p-2 space-y-2">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
            </div>
          ) : (
            <>
              {options.length > 0 ? (
                options.map((option) => {
                  const val = option.value === "" ? "__EMPTY__" : option.value;
                  return (
                    <SelectItem key={val} value={val}>
                      {option.label}
                    </SelectItem>
                  );
                })
              ) : (
                <div className="p-2 text-sm text-muted-foreground text-center">
                  Sem resultados
                </div>
              )}

              <div className="flex items-center justify-between p-2 border-t mt-2">
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label="Página anterior"
                  onClick={handlePrevious}
                  disabled={pagination.page <= 1 || isLoading}
                  className="h-8 w-8 p-0"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-xs text-muted-foreground">
                  {pagination.page} / {pagination.totalPages}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label="Página seguinte"
                  onClick={handleNext}
                  disabled={
                    pagination.page >= pagination.totalPages || isLoading
                  }
                  className="h-8 w-8 p-0"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </>
          )}
        </SelectContent>
      </Select>
      {error && (
        <p className="text-[10px] font-bold text-destructive uppercase tracking-widest mt-1">
          {error}
        </p>
      )}
    </div>
  );
}
