"use client";

import { useSearchParams, usePathname } from "next/navigation";
import { useCallback, useSyncExternalStore } from "react";

const URL_PARAMS_EVENT = "med-url-params-change";

function subscribeUrlParams(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("popstate", callback);
  window.addEventListener(URL_PARAMS_EVENT, callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener(URL_PARAMS_EVENT, callback);
  };
}

function getClientSearchSnapshot() {
  return typeof window !== "undefined" ? window.location.search : "";
}

export function replaceUrlQuery(pathname: string, params: URLSearchParams) {
  if (typeof window === "undefined") return;
  const qs = params.toString();
  const nextUrl = `${pathname}${qs ? `?${qs}` : ""}`;
  window.history.replaceState(null, "", nextUrl);
  window.dispatchEvent(new Event(URL_PARAMS_EVENT));
}

export function useLiveSearchParamsString(): string {
  const nextSearchParams = useSearchParams();
  const ssrFallback = nextSearchParams.toString();
  return useSyncExternalStore(
    subscribeUrlParams,
    getClientSearchSnapshot,
    () => (ssrFallback ? `?${ssrFallback}` : "")
  );
}

/**
 * Sincronização de filtros na URL (shallow, instantânea e sem race conditions):
 * - Actualiza `window.history.replaceState` sem roundtrip RSC do App Router.
 * - Notifica todos os consumidores (`useURLSearchParams`, `usePagination`, `ListFilterBar`)
 *   sincronamente via `useSyncExternalStore`.
 * - Repõe automaticamente `page=1` ao alterar qualquer filtro.
 */
export function useURLSearchParams(_prefix?: string) {
  const rawSearch = useLiveSearchParamsString();
  const pathname = usePathname();

  const getParam = useCallback(
    (key: string) => {
      return new URLSearchParams(rawSearch).get(key);
    },
    [rawSearch]
  );

  const setParam = useCallback(
    (key: string, value: string | null | undefined) => {
      const currentSearch =
        typeof window !== "undefined" ? window.location.search : rawSearch;
      const params = new URLSearchParams(currentSearch);
      if (value === null || value === undefined || value === "") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
      if (key !== "page") {
        params.set("page", "1");
      }
      replaceUrlQuery(pathname, params);
    },
    [rawSearch, pathname]
  );

  const setParams = useCallback(
    (newParams: Record<string, string | null | undefined>) => {
      const currentSearch =
        typeof window !== "undefined" ? window.location.search : rawSearch;
      const params = new URLSearchParams(currentSearch);
      let touchesNonPage = false;

      Object.entries(newParams).forEach(([key, value]) => {
        if (key !== "page") touchesNonPage = true;
        if (value === null || value === undefined || value === "") {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      });

      if (touchesNonPage && !("page" in newParams)) {
        params.set("page", "1");
      }

      replaceUrlQuery(pathname, params);
    },
    [rawSearch, pathname]
  );

  const clearParams = useCallback(
    (newParams?: Record<string, string | null | undefined>) => {
      const params = new URLSearchParams();
      if (newParams) {
        Object.entries(newParams).forEach(([key, value]) => {
          if (value !== null && value !== undefined && value !== "") {
            params.set(key, value);
          }
        });
      }
      replaceUrlQuery(pathname, params);
    },
    [pathname]
  );

  const page = parseInt(new URLSearchParams(rawSearch).get("page") || "1", 10) || 1;
  const setPage = useCallback(
    (p: number) => {
      const currentSearch =
        typeof window !== "undefined" ? window.location.search : rawSearch;
      const params = new URLSearchParams(currentSearch);
      params.set("page", p.toString());
      replaceUrlQuery(pathname, params);
    },
    [rawSearch, pathname]
  );

  const search = getParam("search") || "";
  const setSearch = useCallback(
    (value: string) => {
      setParam("search", value);
    },
    [setParam]
  );

  return {
    getParam,
    setParam,
    setParams,
    clearParams,
    page,
    setPage,
    search,
    setSearch,
  };
}
