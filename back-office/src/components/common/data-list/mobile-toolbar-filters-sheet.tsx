"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Icon } from "@/components/common";
import { cn } from "@/lib/utils";

interface MobileToolbarFiltersSheetProps {
  title?: string;
  triggerLabel?: string;
  activeCount?: number;
  summary?: string;
  onOpenChange?: (open: boolean) => void;
  onApply?: () => void;
  onReset?: () => void;
  hasDraftChanges?: boolean;
  desktopClassName?: string;
  children: ReactNode;
  mobileChildren?: ReactNode;
}

/**
 * Wrapper responsivo copiado do `mindschool-frontend`:
 * - Desktop (`md+`): renderiza os controlos inline (`children`).
 * - Mobile (`< md`): colapsa num botão compacto com contador que abre um Bottom Sheet Drawer (`max-h-[88dvh]`).
 */
export function MobileToolbarFiltersSheet({
  title = "Filtros e Selecção",
  triggerLabel = "Filtros",
  activeCount = 0,
  summary,
  onOpenChange,
  onApply,
  onReset,
  hasDraftChanges,
  desktopClassName,
  children,
  mobileChildren,
}: MobileToolbarFiltersSheetProps) {
  const [open, setOpen] = useState(false);

  const setSheetOpen = (next: boolean) => {
    setOpen(next);
    onOpenChange?.(next);
  };

  const handleApply = () => {
    onApply?.();
    setSheetOpen(false);
  };

  return (
    <>
      <div className="flex flex-col gap-2 md:hidden">
        <div className="flex items-center justify-between gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setSheetOpen(true)}
            className="min-h-11 h-11 flex-1 justify-between gap-2 rounded-xs px-3.5 font-medium"
          >
            <span className="flex items-center gap-2 min-w-0">
              <Icon
                name="SlidersHorizontal"
                className="size-4 shrink-0 text-primary"
              />
              <span className="truncate">{summary || triggerLabel}</span>
            </span>
            {activeCount > 0 && (
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                {activeCount}
              </span>
            )}
          </Button>
        </div>
      </div>

      <div
        className={cn(
          "hidden md:flex md:flex-wrap md:items-end gap-3",
          desktopClassName
        )}
      >
        {children}
      </div>

      <Sheet open={open} onOpenChange={setSheetOpen}>
        <SheetContent
          side="bottom"
          onOpenAutoFocus={(e) => e.preventDefault()}
          className="max-h-[88dvh] flex flex-col gap-0 p-0 rounded-t-xs border-t md:hidden"
        >
          <div className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full bg-muted-foreground/25" />
          <SheetHeader className="flex flex-row items-center justify-between border-b px-4 py-2 space-y-0">
            {onReset ? (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex min-h-11 items-center px-2 -ml-2 text-xs font-medium text-destructive transition-opacity hover:underline"
              >
                Repor
              </button>
            ) : (
              <div className="w-11" aria-hidden="true" />
            )}
            <SheetTitle className="text-base font-semibold text-foreground">
              {title}
            </SheetTitle>
            <div className="w-11" aria-hidden="true" />
          </SheetHeader>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 space-y-4">
            {mobileChildren ?? children}
          </div>

          <div className="shrink-0 border-t bg-background px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] flex flex-col gap-2">
            <Button
              type="button"
              onClick={handleApply}
              className="h-11 w-full rounded-xs text-sm font-semibold"
            >
              {hasDraftChanges ? "Aplicar selecção" : "Concluir"}
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

