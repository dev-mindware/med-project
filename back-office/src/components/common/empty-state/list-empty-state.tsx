import type { ComponentProps, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "./index";

/** Chaves de URL que ordenam ou paginam, mas não escondem registos. */
const NON_FILTER_KEYS = new Set(["orderBy", "orderDirection", "limit", "page"]);

export function hasListFilters(filters: object): boolean {
  return Object.entries(filters).some(
    ([key, value]) => !NON_FILTER_KEYS.has(key) && Boolean(value)
  );
}

interface ListEmptyStateProps {
  icon: ComponentProps<typeof EmptyState>["icon"];
  /** Título quando ainda não existe nenhum registo. */
  title: string;
  description?: string;
  filtered: boolean;
  onClearFilters: () => void;
  /** Botão para criar o primeiro registo. */
  action?: ReactNode;
}

/** Lista vazia: distingue «ainda não há registos» de «os filtros não encontraram nada». */
export function ListEmptyState({
  icon,
  title,
  description = "Os registos aparecem aqui assim que forem adicionados.",
  filtered,
  onClearFilters,
  action,
}: ListEmptyStateProps) {
  if (filtered) {
    return (
      <EmptyState
        icon="SearchX"
        title="Nenhum resultado para estes filtros"
        description="Altere a pesquisa ou limpe os filtros para ver todos os registos."
        action={
          <Button variant="outline" onClick={onClearFilters}>
            Limpar filtros
          </Button>
        }
      />
    );
  }

  return (
    <EmptyState icon={icon} title={title} description={description} action={action} />
  );
}
