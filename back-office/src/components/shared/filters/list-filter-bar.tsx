"use client";

import { useEffect, useState } from "react";
import { useDebounce } from "use-debounce";
import { DesktopFilterBar } from "./desktop-filter-bar";
import { MobileFilterSheet } from "./mobile-filter-sheet";
import type { ListFilterBarProps } from "./types";

/**
 * Barra de filtros unificada seguindo o padrão `mindschool-frontend`:
 * - Desktop (`hidden sm:flex`): pesquisa com debounce (350ms), popovers inline com busca interna,
 *   ordenação separada ("Ordenar por" + "Ordem") e datas.
 * - Mobile (`sm:hidden`): pesquisa + botão gatilho compacto com contador e Bottom Sheet Drawer
 *   com rascunho (`draft`) separado dos filtros aplicados.
 */
export function ListFilterBar(props: ListFilterBarProps) {
  const { search = "", onSearchChange } = props;
  const [localSearch, setLocalSearch] = useState(search || "");
  const [debouncedSearch] = useDebounce(localSearch, 350);

  // Sincroniza o input se a URL mudar externamente (ex.: limpar filtros)
  useEffect(() => {
    setLocalSearch(search || "");
  }, [search]);

  // Propaga pesquisa com debounce para a URL
  useEffect(() => {
    if (!onSearchChange) return;
    const current = search || "";
    if (debouncedSearch !== current) {
      onSearchChange(debouncedSearch.trim() ? debouncedSearch : null);
    }
  }, [debouncedSearch, search, onSearchChange]);

  return (
    <div className="mb-6 flex flex-col gap-3">
      <DesktopFilterBar
        {...props}
        localSearch={localSearch}
        setLocalSearch={setLocalSearch}
      />
      <MobileFilterSheet
        {...props}
        localSearch={localSearch}
        setLocalSearch={setLocalSearch}
      />
    </div>
  );
}

