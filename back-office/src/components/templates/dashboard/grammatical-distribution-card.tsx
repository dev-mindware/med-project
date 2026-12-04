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
    return <Skeleton className="h-[300px] w-full rounded-xl" />;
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
    <Card className="gap-0 overflow-hidden border bg-card py-0 shadow-sm">
      <CardHeader className="flex flex-col gap-2 border-b px-4 py-3 sm:flex-row sm:items-center sm:justify-between [.border-b]:pb-3">
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2">
            <div className="rounded-md bg-primary/10 p-1.5 text-primary">
              <BookOpen className="h-4 w-4" />
            </div>
            <CardTitle className="text-sm font-semibold text-foreground">Categorias Gramaticais</CardTitle>
          </div>
          <CardDescription className="text-xs text-muted-foreground">
            Composição morfossintáctica das entradas catalogadas
          </CardDescription>
        </div>
        <Badge variant="outline" className="w-fit gap-1 py-1 text-xs font-semibold tabular-nums">
          {formatNumber(total)} vocábulos · {categories.length} categorias
        </Badge>
      </CardHeader>

      <CardContent className="p-4">
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-[200px_1fr]">
          <div className="mx-auto w-full max-w-[200px]">
            <ChartContainer config={chartConfig} className="aspect-square w-full">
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
                  innerRadius={56}
                  outerRadius={84}
                  paddingAngle={2}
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
                          <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                            <tspan x={viewBox.cx} y={(viewBox.cy ?? 0) - 4} className="fill-foreground text-xl font-extrabold tracking-tight">
                              {formatNumber(total)}
                            </tspan>
                            <tspan x={viewBox.cx} y={(viewBox.cy ?? 0) + 14} className="fill-muted-foreground text-[10px] font-medium uppercase tracking-wider">
                              vocábulos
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

          <ul className="grid grid-cols-1 gap-2 xl:grid-cols-2">
            {categories.map((cat) => (
              <li
                key={cat.name}
                className="min-w-0 space-y-1.5 rounded-lg border border-border/60 bg-muted/20 p-2.5 transition-colors hover:bg-muted/40"
                title={cat.description}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: cat.color }} />
                    <span className="truncate text-sm font-semibold text-foreground">{cat.name}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1.5">
                    <span className="text-sm font-bold tabular-nums text-foreground">{formatNumber(cat.value)}</span>
                    <span
                      className="rounded border px-1.5 py-0.5 text-xs font-semibold tabular-nums"
                      style={{ borderColor: `${cat.color}40`, backgroundColor: `${cat.color}15`, color: cat.color }}
                    >
                      {formatPercent(cat.percentage)}
                    </span>
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted/60">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${Math.min(100, cat.percentage)}%`, backgroundColor: cat.color }}
                  />
                </div>
                <p className="truncate text-[11px] text-muted-foreground">{cat.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
