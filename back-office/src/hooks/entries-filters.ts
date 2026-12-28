import { useURLSearchParams } from "@/hooks/common";
import { useCallback } from "react";

export type EntriesFilters = {
  orderBy: string | null;
  orderDirection: "asc" | "desc" | null;
  approvalStatus: string | null;
  isVocabulary: string | null;
  isVocabularyEP: string | null;
  isForeignism: string | null;
  createdById: string | null;
  languageCode: string | null;
  grammaticalCategory: string | null;
  entryType: string | null;
  letter: string | null;
  startDate: string | null;
  endDate: string | null;
  search: string | null;
  limit: number | null;
  assignmentBatchId: string | null;
};

export function useEntriesFilters() {
  const { 
    getParam, 
    setParams,
    clearParams, 
    page, 
    setPage,
    search: urlSearch,
  } = useURLSearchParams("entries");

  const filters: EntriesFilters = {
    orderBy: getParam("orderBy"),
    orderDirection: getParam("orderDirection") as "asc" | "desc" | null,
    approvalStatus: getParam("approvalStatus"),
    isVocabulary: getParam("isVocabulary"),
    isVocabularyEP: getParam("isVocabularyEP"),
    isForeignism: getParam("isForeignism"),
    createdById: getParam("createdById"),
    languageCode: getParam("languageCode"),
    grammaticalCategory: getParam("grammaticalCategory"),
    entryType: getParam("entryType"),
    letter: getParam("letter"),
    startDate: getParam("startDate"),
    endDate: getParam("endDate"),
    search: getParam("search") || urlSearch,
    limit: getParam("limit") ? parseInt(getParam("limit")!) : null,
    assignmentBatchId: getParam("assignmentBatchId"),
  };

  const setFilters = useCallback((newFilters: Partial<EntriesFilters>) => {
    setParams({
      page: "1",
      ...newFilters,
    } as unknown as Record<string, string | null | undefined>);
  }, [setParams]);

  const clearAllFilters = useCallback(() => {
    clearParams({ page: "1" });
  }, [clearParams]);

  return {
    filters,
    setFilters,
    clearAllFilters,
    page,
    setPage,
  };
}
