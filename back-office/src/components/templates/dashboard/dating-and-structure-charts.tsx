"use client";

import { useMemo } from "react";
import { useDashboardStats } from "@/hooks";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/common";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { AreaChart, Area, CartesianGrid, XAxis, YAxis } from "recharts";
import { formatNumber, formatPercent } from "@/lib/format-stats";
import { CalendarRange, GitBranch } from "lucide-react";

const STRUCTURE_COLORS = ["#2563EB", "#10B981", "#3B82F6", "#F59E0B", "#64748B"];

export function DatingAndStructureCharts() {
  const { data, isLoading } = useDashboardStats();

  const datingTimeline = useMemo(
    () => data?.charts?.datingTimeline ?? [],
    [data]
  );

  const structures = useMemo(
    () => data?.charts?.grammaticalStructures ?? [],
    [data]
  );

  const totalDated = useMemo(() => {
    if (typeof data?.datedEntriesCount === "number") return data.datedEntriesCount;
    return datingTimeline.reduce((acc, item) => acc + item.count, 0);
  }, [data?.datedEntriesCount, datingTimeline]);

  const areaConfig: ChartConfig = {
    count: {
      label: "Vocábulos datados",
      color: "var(--primary)",
    },
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Skeleton className="h-[320px] lg:col-span-7" />
        <Skeleton className="h-[320px] lg:col-span-5" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <Card className="lg:col-span-7">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <CalendarRange className="w-4 h-4 text-primary" />
              <CardTitle>Datação Histórica nos Corpora</CardTitle>
            </div>
            <CardDescription>
              Ano da primeira ocorrência documental atestada por vocábulo
            </CardDescription>
          </div>
          <Badge variant="default">
            {formatNumber(totalDated)} datados
          </Badge>
        </CardHeader>

        <CardContent>
          {datingTimeline.length === 0 ? (
            <EmptyState
              icon="Calendar"
              title="Sem série cronológica"
              description="A API ainda não devolveu a distribuição de datação por ano."
              className="mt-0"
            />
          ) : (
            <ChartContainer config={areaConfig} className="h-[220px] w-full">
              <AreaChart data={datingTimeline} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="medPrimaryFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
                <XAxis
                  dataKey="year"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                />
                <ChartTooltip
                  cursor={{ stroke: "var(--primary)", strokeOpacity: 0.35 }}
                  content={<ChartTooltipContent />}
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="var(--primary)"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#medPrimaryFill)"
                />
              </AreaChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      <Card className="lg:col-span-5 flex flex-col">
        <CardHeader className="border-b">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-primary" />
              <CardTitle>Estrutura Gramatical</CardTitle>
            </div>
            <Badge variant="outline">Cunha &amp; Cintra</Badge>
          </div>
          <CardDescription>
            Formação morfológica das entradas do acervo
          </CardDescription>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col justify-center space-y-3">
          {structures.length === 0 ? (
            <EmptyState
              icon="Layers"
              title="Sem dados de estrutura"
              description="A API ainda não devolveu a distribuição morfológica."
              className="mt-0"
            />
          ) : (
            structures.map((item, idx) => {
              const color = STRUCTURE_COLORS[idx % STRUCTURE_COLORS.length];
              return (
                <div key={item.name} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-foreground truncate">{item.name}</span>
                    <div className="flex items-center gap-2 shrink-0 tabular-nums">
                      <span className="font-semibold text-foreground">{formatNumber(item.value)}</span>
                      <span className="text-muted-foreground">{formatPercent(item.percentage)}</span>
                    </div>
                  </div>
                  <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, Math.max(1.5, item.percentage))}%`,
                        backgroundColor: color,
                      }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}

