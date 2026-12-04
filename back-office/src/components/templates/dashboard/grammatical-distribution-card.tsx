"use client";

import { useMemo } from "react";
import { useDashboardStats } from "@/hooks";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/common";
import { formatNumber, formatPercent, shareOf } from "@/lib/format-stats";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { PieChart, Pie, Cell, Label } from "recharts";
import { BookOpen } from "lucide-react";

interface CategoryItem {
  name: string;
  value: number;
  percentage: number;
  color: string;
  description: string;
}

const CATEGORY_META: Record<string, { description: string; color: string }> = {
  "Substantivos": {
    description: "Substantivos comuns, próprios, abstractos e colectivos catalogados",
    color: "#2563EB", // Blue 600
  },
  "Adjectivos": {
    description: "Qualificativos, relacionais e formas biformes/uniformes",
    color: "#059669", // Emerald 600
  },
  "Advérbios": {
    description: "Advérbios de modo, tempo, lugar, afirmação, negação e intensidade",
    color: "#8B5CF6", // Violet 600
  },
  "Verbos": {
    description: "Formas infinitivas transitivas, intransitivas e pronominais",
    color: "#D97706", // Amber 600
  },
  "Pronomes": {
    description: "Pronomes pessoais, possessivos, demonstrativos e relativos",
    color: "#0284C7", // Sky 600
  },
  "Interjeições": {
    description: "Expressões emotivas, apelativas e fórmulas conversacionais",
    color: "#EC4899", // Pink 600
  },
  "Outras Classes": {
    description: "Preposições, conjunções, numerais e artigos relacionais",
    color: "#64748B", // Slate 500
  },
};

const FALLBACK_COLORS = ["#2563EB", "#059669", "#8B5CF6", "#D97706", "#0284C7", "#EC4899", "#64748B"];

export function GrammaticalDistributionCard() {
  const { data, isLoading } = useDashboardStats();

  // Só dados devolvidos pela API: sem valores de reserva inventados.
  const categories = useMemo<CategoryItem[]>(() => {
    const apiCats = data?.charts?.grammaticalCategories ?? [];
    const apiTotal = apiCats.reduce((sum, cat) => sum + cat.value, 0);
    return apiCats.map((cat, i) => {
      const meta = CATEGORY_META[cat.name];
      return {
        name: cat.name,
        value: cat.value,
        percentage: Number.isFinite(cat.percentage) ? cat.percentage : shareOf(cat.value, apiTotal),
        color: cat.color || meta?.color || FALLBACK_COLORS[i % FALLBACK_COLORS.length],
        description: meta?.description || "Classe gramatical",
      };
    });
  }, [data]);

  const total = useMemo(() => {
    return categories.reduce((sum, item) => sum + item.value, 0);
  }, [categories]);

  const chartConfig = useMemo<ChartConfig>(() => {
    const cfg: ChartConfig = {
      value: { label: "Vocábulos" },
    };
    categories.forEach((cat) => {
      cfg[cat.name] = {
        label: cat.name,
        color: cat.color,
      };
    });
    return cfg;
  }, [categories]);

  const pieData = useMemo(() => {
    return categories.map((cat) => ({
      name: cat.name,
      value: cat.value,
      fill: cat.color,
    }));
  }, [categories]);

  if (isLoading) {
    return <Skeleton className="h-[420px] w-full rounded-2xl" />;
  }

  if (categories.length === 0) {
    return (
      <EmptyState
        icon="ChartPie"
        title="Sem categorias gramaticais"
        description="A API não devolveu a distribuição por categoria gramatical. Quando existir, será apresentada aqui com valores absolutos e percentagens."
        className="mt-0"
      />
    );
  }

  return (
    <Card className="border shadow-soft-sm bg-card overflow-hidden">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
              <BookOpen className="w-5 h-5" />
            </div>
            <CardTitle className="text-lg font-bold tracking-tight text-foreground">
              Organização por Categoria Gramatical
            </CardTitle>
          </div>
          <CardDescription className="text-xs sm:text-sm text-muted-foreground">
            Composição morfossintáctica detalhada das entradas lexicográficas catalogadas no acervo
          </CardDescription>
        </div>

        <Badge variant="outline" className="w-fit gap-1 py-1 text-xs font-semibold tabular-nums">
          {formatNumber(total)} vocábulos · {categories.length} categorias
        </Badge>
      </CardHeader>

      <CardContent className="pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Donut Chart Visualizer */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            <div className="relative w-full max-w-[280px] aspect-square">
              <ChartContainer config={chartConfig} className="w-full h-full">
                <PieChart>
                  <ChartTooltip
                    cursor={false}
                    content={
                      <ChartTooltipContent
                        hideLabel
                        formatter={(value, name) => (
                          <div className="flex w-full items-center justify-between gap-4">
                            <span className="text-muted-foreground">{name}</span>
                            <span className="font-mono font-semibold tabular-nums text-foreground">
                              {formatNumber(Number(value))} · {formatPercent(shareOf(Number(value), total))}
                            </span>
                          </div>
                        )}
                      />
                    }
                  />
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={72}
                    outerRadius={105}
                    paddingAngle={3}
                    strokeWidth={2}
                    stroke="hsl(var(--card))"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                    <Label
                      content={({ viewBox }) => {
                        if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                          return (
                            <text
                              x={viewBox.cx}
                              y={viewBox.cy}
                              textAnchor="middle"
                              dominantBaseline="middle"
                            >
                              <tspan
                                x={viewBox.cx}
                                y={(viewBox.cy ?? 0) - 6}
                                className="fill-foreground text-3xl font-extrabold tracking-tight"
                              >
                                {formatNumber(total)}
                              </tspan>
                              <tspan
                                x={viewBox.cx}
                                y={(viewBox.cy ?? 0) + 18}
                                className="fill-muted-foreground text-xs font-medium uppercase tracking-wider"
                              >
                                Vocábulos Registados
                              </tspan>
                            </text>
                          );
                        }
                      }}
                    />
                  </Pie>
                </PieChart>
              </ChartContainer>
            </div>
            <p className="text-xs text-muted-foreground mt-2 text-center">
              Passe o cursor sobre os segmentos para ver o valor e a percentagem
            </p>
          </div>

          {/* Detailed KPI List with Progress Bars */}
          <div className="lg:col-span-7 space-y-4">
            {categories.map((cat) => (
              <div
                key={cat.name}
                className="p-3.5 rounded-xl border border-border/60 bg-muted/20 hover:bg-muted/40 transition-colors space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-3 h-3 rounded-full shrink-0 shadow-sm"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span className="font-semibold text-sm text-foreground truncate">
                      {cat.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-sm font-bold text-foreground tabular-nums">
                      {formatNumber(cat.value)}
                    </span>
                    <Badge
                      variant="outline"
                      className="font-semibold text-xs tabular-nums px-2 py-0.5 border"
                      style={{
                        borderColor: `${cat.color}40`,
                        backgroundColor: `${cat.color}15`,
                        color: cat.color,
                      }}
                    >
                      {formatPercent(cat.percentage)}
                    </Badge>
                  </div>
                </div>

                <div className="relative w-full">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted/60">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${Math.min(100, cat.percentage)}%`,
                      backgroundColor: cat.color,
                    }}
                  />
                  </div>
                </div>

                <p className="text-[11px] text-muted-foreground">
                  {cat.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
