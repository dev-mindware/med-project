"use client";

import { useMemo } from "react";
import { useDashboardStats } from "@/hooks";
import type { QualityKpis } from "@/types/stats";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { BarChart, Bar, CartesianGrid, XAxis, YAxis, Cell } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/common";
import { formatNumber, formatPercent, shareOf, toPercentScale } from "@/lib/format-stats";
import { FileText, ShieldCheck, Database, CheckCircle, AlertTriangle } from "lucide-react";

const DOC_COLORS = ["#3B82F6", "#6366F1", "#8B5CF6", "#10B981", "#F59E0B", "#EC4899", "#0EA5E9", "#64748B"];

const QUALITY_ROWS = [
  {
    key: "authentic",
    label: "Definições lexicográficas autênticas",
    description: "Proporção de definições extraídas de fonte lexicográfica, sem texto genérico.",
    read: (k: QualityKpis) => k.authenticDefinitionsRate,
    tone: { box: "border-emerald-500/20 bg-emerald-500/5", text: "text-emerald-700 dark:text-emerald-300", bar: "bg-emerald-500" },
  },
  {
    key: "syllabic",
    label: "Divisão silábica AO45",
    description: "Entradas com separação silábica conforme o Acordo Ortográfico.",
    read: (k: QualityKpis) => k.ao45SyllabicCompliance,
    tone: { box: "border-blue-500/20 bg-blue-500/5", text: "text-blue-700 dark:text-blue-300", bar: "bg-blue-500" },
  },
  {
    key: "phonetic",
    label: "Pronúncia AO45",
    description: "Entradas com transcrição fonética e sílaba tónica conformes.",
    read: (k: QualityKpis) => k.ao45PhoneticCompliance,
    tone: { box: "border-purple-500/20 bg-purple-500/5", text: "text-purple-700 dark:text-purple-300", bar: "bg-purple-500" },
  },
];

export function CorpusProvenanceCard() {
  const { data, isLoading } = useDashboardStats();

  const corpus = data?.corpus ?? data?.charts?.corpus;
  const kpis = data?.qualityKpis ?? data?.charts?.qualityKpis;

  // Só dados devolvidos pela API: sem valores de reserva inventados.
  const docCategories = useMemo(
    () =>
      (corpus?.categories ?? []).map((item, i) => ({
        name: item.name,
        value: item.value,
        color: DOC_COLORS[i % DOC_COLORS.length],
      })),
    [corpus]
  );

  const totalDocs = corpus?.sourceDocumentsTotal ?? docCategories.reduce((sum, c) => sum + c.value, 0);
  const totalOccurrences = corpus?.termOccurrencesTotal;

  const chartConfig = useMemo<ChartConfig>(() => {
    const cfg: ChartConfig = {
      value: { label: "PDF" },
    };
    docCategories.forEach((cat) => {
      cfg[cat.name] = { label: cat.name, color: cat.color };
    });
    return cfg;
  }, [docCategories]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Skeleton className="h-[340px] rounded-xl lg:col-span-7" />
        <Skeleton className="h-[340px] rounded-xl lg:col-span-5" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Corpus Sources Breakdown */}
      <Card className="lg:col-span-7 gap-0 border shadow-sm bg-card overflow-hidden py-0">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b px-4 py-3 [.border-b]:pb-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600">
                <FileText className="w-5 h-5" />
              </div>
              <CardTitle className="text-sm font-semibold text-foreground">
                Documentos Fonte dos Corpora MED
              </CardTitle>
            </div>
            <CardDescription className="text-xs text-muted-foreground">
              {formatNumber(totalDocs)} documentos-fonte catalogados, agrupados por tipo
            </CardDescription>
          </div>
          {totalOccurrences !== undefined && (
            <Badge variant="outline" className="gap-1 text-xs border-emerald-500/30 text-emerald-600 bg-emerald-500/10 py-1 tabular-nums">
              <Database className="w-3.5 h-3.5" />
              {formatNumber(totalOccurrences)} ocorrências
            </Badge>
          )}
        </CardHeader>

        <CardContent className="p-4">
          {docCategories.length === 0 ? (
            <EmptyState
              icon="ChartBar"
              title="Sem documentos-fonte"
              description="A API não devolveu a distribuição do corpus por tipo de documento."
              className="mt-0"
            />
          ) : (
          <>
          <ChartContainer config={chartConfig} className="h-[170px] w-full">
            <BarChart data={docCategories} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="hsl(var(--border))" strokeDasharray="3 3" />
              <XAxis
                dataKey="name"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
              />
              <ChartTooltip
                cursor={{ fill: "hsl(var(--muted) / 0.3)" }}
                content={<ChartTooltipContent
                    hideLabel
                    formatter={(value, name) => (
                      <div className="flex w-full items-center justify-between gap-4">
                        <span className="text-muted-foreground">{name}</span>
                        <span className="font-mono font-semibold tabular-nums text-foreground">
                          {formatNumber(Number(value))} docs · {formatPercent(shareOf(Number(value), totalDocs))}
                        </span>
                      </div>
                    )}
                  />}
              />
              <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={48}>
                {docCategories.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ChartContainer>

          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 xl:grid-cols-3 gap-2 mt-3 pt-3 border-t">
            {docCategories.map((cat) => (
              <div key={cat.name} className="flex items-center gap-2 p-2 rounded-lg bg-muted/20 border border-border/40">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] text-muted-foreground truncate">{cat.name}</p>
                  <p className="text-xs font-bold text-foreground tabular-nums">
                    {formatNumber(cat.value)} docs · {formatPercent(shareOf(cat.value, totalDocs))}
                  </p>
                </div>
              </div>
            ))}
          </div>
          </>
          )}
        </CardContent>
      </Card>

      {/* Rigor Editorial & Quality Audit — valores vindos da API */}
      <Card className="lg:col-span-5 gap-0 border shadow-sm bg-card overflow-hidden py-0 flex flex-col">
        <CardHeader className="border-b px-4 py-3 [.border-b]:pb-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-600">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <CardTitle className="text-sm font-semibold text-foreground">
                Rigor Editorial & AO45
              </CardTitle>
            </div>
          </div>
          <CardDescription className="text-xs text-muted-foreground mt-1">
            Indicadores de conformidade calculados sobre as entradas do acervo
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-1 flex-col gap-2.5 p-4">
          {!kpis ? (
            <EmptyState
              icon="ShieldCheck"
              title="Indicadores de qualidade indisponíveis"
              description="A API não devolveu os indicadores de conformidade AO45 nem de definições."
              className="mt-0"
            />
          ) : (
            QUALITY_ROWS.map((row) => {
              const pct = Math.min(100, toPercentScale(row.read(kpis)));
              const full = pct >= 100;
              return (
                <div key={row.key} className={`space-y-1.5 rounded-lg border p-2.5 ${row.tone.box}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`flex items-center gap-1.5 text-xs font-bold ${row.tone.text}`}>
                      <CheckCircle className="h-4 w-4 shrink-0" />
                      {row.label}
                    </span>
                    <span className={`text-sm font-extrabold tabular-nums ${row.tone.text}`}>{formatPercent(pct)}</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div className={`h-full rounded-full ${row.tone.bar}`} style={{ width: `${pct}%` }} />
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    {row.description}
                    {!full && " Há entradas ainda por conformar."}
                  </p>
                </div>
              );
            })
          )}

          {kpis && (
            <div
              className={`flex items-center justify-between gap-2 rounded-xl border p-3 text-xs ${
                kpis.genericDefinitions > 0
                  ? "border-amber-500/30 bg-amber-500/5 text-amber-700 dark:text-amber-300"
                  : "border-emerald-500/20 bg-emerald-500/5 text-emerald-700 dark:text-emerald-300"
              }`}
            >
              <span className="flex items-center gap-1.5 font-bold">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                Definições genéricas ou circulares
              </span>
              <span className="font-extrabold tabular-nums">{formatNumber(kpis.genericDefinitions)}</span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
