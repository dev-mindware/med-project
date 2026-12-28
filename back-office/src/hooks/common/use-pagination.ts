"use client";
import { useEffect } from "react";
import { api } from "@/services/api";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import {
  replaceUrlQuery,
  useLiveSearchParamsString,
} from "./use-url-search-params";

export interface PaginationResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface UsePaginatedFetchOptions {
  endpoint: string;
  queryKey: any[] | string;
  queryParams?: Record<string, any>;
  enabled?: boolean;
  keepPreviousData?: boolean;
  staleTime?: number;
  prefetchNextPage?: boolean;
}

function normalizePaginationResponse<T>(
  raw: any,
  page: number,
  fallbackLimit?: number
): PaginationResponse<T> {
  if (Array.isArray(raw)) {
    return {
      data: raw as T[],
      total: raw.length,
      page,
      limit: fallbackLimit ?? Math.max(raw.length, 10),
      totalPages: 1,
    };
  }

  const dataKey = Object.keys(raw).find((key) =>
    Array.isArray(raw[key])
  ) as keyof typeof raw;

  return {
    data: (raw[dataKey] as T[]) ?? [],
    total: raw.total ?? 0,
    page: raw.page ?? page,
    limit: raw.limit ?? fallbackLimit ?? 10,
    totalPages:
      raw.totalPages ??
      (raw.total && raw.limit ? Math.ceil(raw.total / raw.limit) : 1),
  };
}

export function usePagination<T>({
  endpoint,
  queryKey,
  queryParams = {},
  enabled = true,
  keepPreviousData = true,
  staleTime,
  prefetchNextPage = true,
}: UsePaginatedFetchOptions) {
  const queryClient = useQueryClient();
  const rawSearch = useLiveSearchParamsString();
  const pathname = usePathname();

  const page = Number(new URLSearchParams(rawSearch).get("page")) || 1;
  const baseKey = Array.isArray(queryKey) ? queryKey : [queryKey];

  const query = useQuery<PaginationResponse<T>>({
    queryKey: [...baseKey, page, queryParams],
    queryFn: async ({ signal }) => {
      const response = await api.get(endpoint, {
        params: { page, ...queryParams },
        signal,
      });
      return normalizePaginationResponse<T>(
        response.data,
        page,
        queryParams.limit
      );
    },
    enabled,
    staleTime,
    gcTime: 300_000,
    retry: 1,
    placeholderData: keepPreviousData ? (prev) => prev : undefined,
  });

  // Prefetch automático da página seguinte para navegação instantânea (0ms)
  useEffect(() => {
    if (!prefetchNextPage || !enabled || !query.data) return;
    if (page >= query.data.totalPages) return;

    const nextPage = page + 1;
    const nextParams = { ...queryParams, page: nextPage };

    void queryClient.prefetchQuery({
      queryKey: [...baseKey, nextPage, nextParams],
      queryFn: async ({ signal }) => {
        const response = await api.get(endpoint, {
          params: nextParams,
          signal,
        });
        return normalizePaginationResponse<T>(
          response.data,
          nextPage,
          queryParams.limit
        );
      },
      staleTime: staleTime ?? 60_000,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, query.data?.totalPages, endpoint, enabled, prefetchNextPage]);

  const updatePageInUrl = (newPage: number) => {
    const currentSearch =
      typeof window !== "undefined" ? window.location.search : rawSearch;
    const params = new URLSearchParams(currentSearch);
    params.set("page", newPage.toString());
    replaceUrlQuery(pathname, params);
  };

  const goToNextPage = () => {
    if (query.data && page < query.data.totalPages) {
      updatePageInUrl(page + 1);
    }
  };

  const goToPreviousPage = () => {
    if (page > 1) {
      updatePageInUrl(page - 1);
    }
  };

  return {
    data: query.data?.data ?? [],
    total: query.data?.total ?? 0,
    page,
    limit: query.data?.limit ?? queryParams.limit ?? 10,
    totalPages: query.data?.totalPages ?? 1,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isPlaceholderData: query.isPlaceholderData,
    isError: query.isError,
    goToNextPage,
    goToPreviousPage,
    setPage: updatePageInUrl,
    refetch: query.refetch,
  };
}
