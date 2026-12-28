"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { StatsCards } from "./stats-cards";
import { GrammaticalDistributionCard } from "./grammatical-distribution-card";
import { CorpusProvenanceCard } from "./corpus-provenance-card";
import { DatingAndStructureCharts } from "./dating-and-structure-charts";
import { ModuleChartCard, StatusChartCard, VocabularyCard } from "./activity-charts";
import { ContributorsCard, RecentActivityCard } from "./recent-activity";
import {
  AdminAssignmentsOverviewCard,
  MyAssignedBatchesCard,
} from "./assignments-overview-card";
import { TitleList } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth, useDashboardStats } from "@/hooks";
import {
  Activity,
  BookOpen,
  ArrowUpRight,
  FileText,
  LayoutDashboard,
  Languages,
  Layers,
} from "lucide-react";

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
  const { user } = useAuth();
  const { data: stats } = useDashboardStats();

  const dashboardMode = (stats as any)?.dashboardMode as
    | "ADMIN_GLOBAL"
    | "SUPERVISOR_ASSIGNED"
    | "OPERATOR_ASSIGNED"
    | "SUPERVISOR_GENERAL"
    | "OPERATOR_PERSONAL"
    | undefined;

  const assignedBatches = ((stats as any)?.assignedBatches ?? []) as any[];
  const assignmentsOverview = (stats as any)?.assignmentsOverview;
  const isAssignedMode =
    dashboardMode === "SUPERVISOR_ASSIGNED" ||
    dashboardMode === "OPERATOR_ASSIGNED";
  const isAdmin = user?.role === "ADMIN";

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

  if (isAssignedMode) {
    const firstBatch = assignedBatches[0];
    const primaryHref = firstBatch
      ? `${firstBatch.moduleRoute}?assignmentBatchId=${firstBatch.id}&approvalStatus=PENDING_APPROVAL`
      : "/vonalp/entries";

    return (
      <div className="flex min-w-0 flex-col gap-4">
        <TitleList
          title={
            dashboardMode === "SUPERVISOR_ASSIGNED"
              ? "O Meu Painel de Supervisão"
              : "O Meu Painel de Trabalho"
          }
          suTitle="Acompanhe o progresso dos lotes atribuídos sob a sua responsabilidade."
        >
          <Button asChild size="sm" className="h-8 gap-1.5 text-xs font-medium">
            <Link href={primaryHref}>
              <BookOpen className="h-3.5 w-3.5" />
              <span>Continuar Revisão</span>
              <ArrowUpRight className="h-3 w-3 opacity-70" />
            </Link>
          </Button>
        </TitleList>

        <StatsCards />

        <MyAssignedBatchesCard batches={assignedBatches} />

        <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="min-w-0 xl:col-span-7">
            <ModuleChartCard />
          </div>
          <div className="min-w-0 xl:col-span-5">
            <StatusChartCard />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <TitleList
        title={
          dashboardMode === "OPERATOR_PERSONAL"
            ? "O Meu Painel de Submissões"
            : "Painel de Controlo & Acervo Lexicográfico"
        }
        suTitle={
          dashboardMode === "OPERATOR_PERSONAL"
            ? "Acompanhe os registos que submeteu, rascunhos e pedidos de correcção."
            : "Monitorização das entradas lexicográficas, da cobertura morfossintáctica e da proveniência documental."
        }
      >
        <div className="flex items-center gap-2">
          {isAdmin && (
            <Button asChild size="sm" variant="outline" className="h-8 gap-1.5 text-xs font-medium">
              <Link href="/administration/assignments">
                <Layers className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Atribuir Lotes</span>
                <span className="sm:hidden">Lotes</span>
              </Link>
            </Button>
          )}
          <Button asChild size="sm" className="h-8 gap-1.5 text-xs font-medium">
            <Link href="/vonalp/entries">
              <BookOpen className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Explorar Vocabulário</span>
              <span className="sm:hidden">Vocabulário</span>
              <ArrowUpRight className="h-3 w-3 opacity-70" />
            </Link>
          </Button>
        </div>
      </TitleList>

      <StatsCards />

      <Tabs value={tab} onValueChange={changeTab} className="min-w-0 gap-3">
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
          {isAdmin && assignmentsOverview && (
            <div className="min-w-0 xl:col-span-12">
              <AdminAssignmentsOverviewCard overview={assignmentsOverview} />
            </div>
          )}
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
