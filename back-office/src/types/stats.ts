export interface GrammaticalCategoryStat {
  name: string;
  value: number;
  percentage: number;
  color?: string;
}

export interface CorpusStats {
  sourceDocumentsTotal: number;
  termOccurrencesTotal: number;
  categories: Array<{ name: string; value: number }>;
}

export interface QualityKpis {
  /** Fracções (0 a 1) de entradas com o campo preenchido. */
  definitionRate: number;
  syllabicDivisionRate: number;
  pronunciationRate: number;
}

export interface DashboardStats {
  cards: Array<{
    label: string;
    value: number;
    icon: string;
    color: string;
    description?: string;
  }>;
  charts: {
    moduleDistribution: Array<{ name: string; value: number }>;
    statusDistribution: Array<{ name: string; value: number }>;
    vocabularyStats: Array<{ name: string; value: number }>;
    grammaticalCategories?: GrammaticalCategoryStat[];
    grammaticalStructures?: Array<{ name: string; value: number; percentage: number }>;
    datingTimeline?: Array<{ year: string; count: number }>;
    subcategories?: Array<{ name: string; value: number }>;
    corpus?: CorpusStats;
    qualityKpis?: QualityKpis;
  };
  schoolManualsCount?: number;
  datedEntriesCount?: number;
  corpus?: CorpusStats;
  qualityKpis?: QualityKpis;
  recentActivity: Array<{
    id: string;
    title: string;
    type: string;
    date: string;
    user: string;
  }>;
  topContributors: Array<{
    name: string;
    role?: string;
    count: number;
  }>;
}

