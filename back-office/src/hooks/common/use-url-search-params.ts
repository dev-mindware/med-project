import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useCallback } from "react";

export function useURLSearchParams(_prefix?: string) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const getParam = useCallback(
    (key: string) => {
      return searchParams.get(key);
    },
    [searchParams]
  );

  const setParam = useCallback(
    (key: string, value: string | null | undefined) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value === null || value === undefined || value === "") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
      if (key !== "page") {
        params.set("page", "1");
      }
      const qs = params.toString();
      router.replace(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
    },
    [searchParams, pathname, router]
  );

  const setParams = useCallback(
    (newParams: Record<string, string | null | undefined>) => {
      const params = new URLSearchParams(searchParams.toString());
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

      const qs = params.toString();
      router.replace(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
    },
    [searchParams, pathname, router]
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
      const queryString = params.toString();
      router.replace(`${pathname}${queryString ? `?${queryString}` : ""}`, {
        scroll: false,
      });
    },
    [pathname, router]
  );

  const page = parseInt(searchParams.get("page") || "1", 10) || 1;
  const setPage = useCallback(
    (p: number) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("page", p.toString());
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [searchParams, pathname, router]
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
