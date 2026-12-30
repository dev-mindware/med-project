"use client"
import { ReactNode } from "react";
import {
  QueryClient,
  QueryClientProvider,
  type InvalidateOptions,
  type InvalidateQueryFilters,
  type QueryKey,
} from "@tanstack/react-query";

/**
 * Ao invalidar, o React Query reaproveita um primeiro carregamento ainda em curso.
 * Numa ligação lenta, essa resposta é anterior à alteração e o registo acabado de
 * criar não aparecia na lista. Aqui o pedido antigo é cancelado e repetido.
 */
class AppQueryClient extends QueryClient {
  async invalidateQueries<TKey extends QueryKey = QueryKey>(
    filters?: InvalidateQueryFilters<TKey>,
    options?: InvalidateOptions,
  ): Promise<void> {
    await this.cancelQueries({
      ...filters,
      predicate: (query) =>
        query.state.data === undefined &&
        query.state.fetchStatus === "fetching" &&
        (filters?.predicate?.(query as never) ?? true),
    } as InvalidateQueryFilters);
    return super.invalidateQueries(filters, options);
  }
}

export const queryClient = new AppQueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 60 * 1000,
    }
  }
});

interface ReactQueryProviderProps {
  children: ReactNode,
}

export function ReactQueryProvider({ children }: ReactQueryProviderProps) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  )
}
