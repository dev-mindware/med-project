"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { StatsCards } from "./stats-cards";
import { GrammaticalDistributionCard } from "./grammatical-distribution-card";
import { CorpusProvenanceCard } from "./corpus-provenance-card";
import { DatingAndStructureCharts } from "./dating-and-structure-charts";
import { ModuleChartCard, StatusChartCard, VocabularyCard } from "./activity-charts";
import { ContributorsCard, RecentActivityCard } from "./recent-activity";
import { TitleList } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Activity, BookOpen, ArrowUpRight, FileText, LayoutDashboard, Languages } from "lucide-react";

const TABS = [
  { value: "overview", label: "Visão geral", icon: LayoutDashboard },
  { value: "vocabulary", label: "Vocabulário", icon: Languages },
  { value: "corpus", label: "Corpus e qualidade", icon: FileText },
  { value: "activity", label: "Actividade", icon: Activity },
] as const;

type TabValue = (typeof TABS)[number]["value"];

const STORAGE_KEY = "dashboard-tab";

function isTab(value: string | null): value is TabValue {
  return TABS.some((tab) => tab.value === value);
}

export function DashboardPageContent() {
  const [tab, setTab] = useState<TabValue>("overview");

  // Lembra o separador escolhido (só conveniência: se o armazenamento falhar, usa "Visão geral").
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (isTab(saved)) setTab(saved);
    } catch {
      /* ignorar */
    }
  }, []);

  const changeTab = useCallback((value: string) => {
    if (!isTab(value)) return;
    setTab(value);
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch {
      /* ignorar */
    }
  }, []);

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <TitleList
        title="Painel de Controlo & Acervo Lexicográfico"
        suTitle="Monitorização das entradas lexicográficas, da cobertura morfossintáctica e da proveniência documental."
      >
        <Button asChild size="sm" className="h-8 gap-1.5 text-xs font-medium">
          <Link href="/vonalp/entries">
            <BookOpen className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Explorar Vocabulário</span>
            <span className="sm:hidden">Vocabulário</span>
            <ArrowUpRight className="h-3 w-3 opacity-70" />
          </Link>
        </Button>
      </TitleList>

      {/* Indicadores principais — sempre visíveis, grelha auto-ajustável */}
      <StatsCards />

      <Tabs value={tab} onValueChange={changeTab} className="min-w-0 gap-3">
        {/* Em ecrãs estreitos a lista desliza na horizontal em vez de quebrar */}
        <div className="-mx-1 overflow-x-auto px-1 pb-1">
          <TabsList className="h-auto w-max gap-1 p-1">
            {TABS.map(({ value, label, icon: Icon }) => (
              <TabsTrigger key={value} value={value} className="gap-1.5">
                <Icon className="h-3.5 w-3.5" />
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <TabsContent value="overview" className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="min-w-0 xl:col-span-7">
            <ModuleChartCard />
          </div>
          <div className="min-w-0 xl:col-span-5">
            <StatusChartCard />
          </div>
          <div className="min-w-0 xl:col-span-8">
            <RecentActivityCard limit={5} onViewAll={() => changeTab("activity")} />
          </div>
          <div className="min-w-0 xl:col-span-4">
            <ContributorsCard />
          </div>
        </TabsContent>

        <TabsContent value="vocabulary" className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="min-w-0 xl:col-span-8">
            <GrammaticalDistributionCard />
          </div>
          <div className="min-w-0 xl:col-span-4">
            <VocabularyCard />
          </div>
        </TabsContent>

        <TabsContent value="corpus" className="min-w-0 space-y-4">
          <CorpusProvenanceCard />
          <DatingAndStructureCharts />
        </TabsContent>

        <TabsContent value="activity" className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="min-w-0 xl:col-span-8">
            <RecentActivityCard limit={50} />
          </div>
          <div className="min-w-0 xl:col-span-4">
            <ContributorsCard />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
