"use client";

import { useDashboardStats } from "@/hooks";
import { EmptyState } from "@/components/common";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { formatNumber, formatPercent, shareOf } from "@/lib/format-stats";
import { Bar, BarChart, CartesianGrid, Cell, Label, LabelList, Pie, PieChart, XAxis } from "recharts";

// Tons da cor primária — adaptam-se a claro/escuro através das variáveis CSS
const PALETTE = [
  "hsl(217 91% 53%)",
  "hsl(217 91% 67%)",
  "hsl(217 91% 77%)",
  "hsl(217 91% 41%)",
  "hsl(217 91% 28%)",
];

const VOCAB_PALETTE: Record<string, string> = {
  VONALP: "hsl(217 91% 53%)",
  "VONALP-EP": "hsl(217 91% 67%)",
  Outros: "hsl(217 91% 80%)",
};
const VOCAB_FALLBACK = "hsl(217 91% 53%)";

function ChartCard({
  title,
  description,
  badge,
  children,
  className = "",
}: {
  title: string;
  description: string;
  badge?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`flex min-w-0 flex-col rounded-xl border border-border bg-card p-4 shadow-sm ${className}`}>
      <header className="mb-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-foreground">{title}</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
        </div>
        {badge && (
          <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold tabular-nums text-primary">
            {badge}
          </span>
        )}
      </header>
      {children}
    </section>
  );
}

function shareTooltip(total: number, unit: string) {
  return (
    <ChartTooltipContent
      hideLabel
      formatter={(value, name) => (
        <div className="flex w-full items-center justify-between gap-4">
          <span className="text-muted-foreground">{name}</span>
          <span className="font-mono font-semibold tabular-nums text-foreground">
            {formatNumber(Number(value))} {unit} · {formatPercent(shareOf(Number(value), total))}
          </span>
        </div>
      )}
    />
  );
}

/** Registos por módulo — gráfico de barras compacto. */
export function ModuleChartCard() {
  const { data, isLoading } = useDashboardStats();
  if (isLoading) return <Skeleton className="h-[260px] rounded-xl" />;

  const moduleData = data?.charts.moduleDistribution ?? [];
  const total = moduleData.reduce((acc, cur) => acc + cur.value, 0);

  const config: ChartConfig = {
    value: { label: "Total" },
    ...Object.fromEntries(
      moduleData.map((item, i) => [item.name, { label: item.name, color: PALETTE[i % PALETTE.length] }])
    ),
  };

  return (
    <ChartCard
      title="Organização por Módulo"
      description="Total de registos em cada categoria linguística"
      badge={moduleData.length ? `${formatNumber(total)} registos` : undefined}
    >
      {moduleData.length === 0 ? (
        <EmptyState icon="ChartBar" title="Sem dados por módulo" description="A API não devolveu a distribuição por módulo." className="mt-0 border-0 bg-transparent py-6" />
      ) : (
        <ChartContainer config={config} className="h-[190px] w-full">
          <BarChart data={moduleData} margin={{ top: 20, left: 0, right: 0 }}>
            <CartesianGrid vertical={false} stroke="hsl(var(--border))" strokeDasharray="3 3" />
            <XAxis
              dataKey="name"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              interval={0}
              tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
            />
            <ChartTooltip cursor={{ fill: "hsl(var(--muted) / 0.4)" }} content={shareTooltip(total, "registos")} />
            <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={52} isAnimationActive={false}>
              {moduleData.map((_, i) => (
                <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
              ))}
              <LabelList
                dataKey="value"
                position="top"
                offset={6}
                className="fill-foreground text-[11px] font-semibold"
                formatter={(v: number) => formatNumber(v)}
              />
            </Bar>
          </BarChart>
        </ChartContainer>
      )}
    </ChartCard>
  );
}

/** Estado de aprovação — donut ao lado da legenda (empilha em ecrãs estreitos). */
export function StatusChartCard() {
  const { data, isLoading } = useDashboardStats();
  if (isLoading) return <Skeleton className="h-[260px] rounded-xl" />;

  const statusData = data?.charts.statusDistribution ?? [];
  const total = statusData.reduce((acc, cur) => acc + cur.value, 0);
  const withFill = statusData.map((item, i) => ({ ...item, fill: PALETTE[i % PALETTE.length] }));

  const config: ChartConfig = {
    value: { label: "Registos" },
    ...Object.fromEntries(withFill.map((item) => [item.name, { label: item.name, color: item.fill }])),
  };

  return (
    <ChartCard title="Estado de Aprovação" description="Resumo do estado dos registos">
      {statusData.length === 0 ? (
        <EmptyState icon="ChartPie" title="Sem estados" description="A API não devolveu o estado dos registos." className="mt-0 border-0 bg-transparent py-6" />
      ) : (
        <div className="flex flex-col items-center gap-3 sm:flex-row">
          <ChartContainer config={config} className="aspect-square h-[170px] shrink-0">
            <PieChart>
              <ChartTooltip content={shareTooltip(total, "registos")} />
              <Pie data={withFill} dataKey="value" nameKey="name" innerRadius={50} outerRadius={76} strokeWidth={2} stroke="hsl(var(--card))">
                <Label
                  content={({ viewBox }) => {
                    if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                      return (
                        <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                          <tspan x={viewBox.cx} y={viewBox.cy} className="fill-foreground text-xl font-bold">
                            {formatNumber(total)}
                          </tspan>
                          <tspan x={viewBox.cx} y={(viewBox.cy ?? 0) + 18} className="fill-muted-foreground text-[10px]">
                            registos
                          </tspan>
                        </text>
                      );
                    }
                  }}
                />
              </Pie>
            </PieChart>
          </ChartContainer>

          <ul className="flex w-full min-w-0 flex-1 flex-col gap-1.5">
            {withFill.map((item) => (
              <li key={item.name} className="flex items-center justify-between gap-2 text-xs">
                <span className="flex min-w-0 items-center gap-1.5 text-muted-foreground">
                  <span className="inline-block h-2 w-2 shrink-0 rounded-full" style={{ background: item.fill }} />
                  <span className="truncate">{item.name}</span>
                </span>
                <span className="shrink-0 font-semibold tabular-nums text-foreground">
                  {formatNumber(item.value)} · {formatPercent(shareOf(item.value, total))}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </ChartCard>
  );
}

/** Vocabulário VONALP — barras de progresso por tipologia. */
export function VocabularyCard() {
  const { data, isLoading } = useDashboardStats();
  if (isLoading) return <Skeleton className="h-[200px] rounded-xl" />;

  const vocabData = data?.charts.vocabularyStats ?? [];
  const total = vocabData.reduce((acc, cur) => acc + cur.value, 0);

  return (
    <ChartCard
      title="Vocabulário VONALP"
      description="Distribuição por tipologia vocabular"
      badge={vocabData.length ? `${formatNumber(total)} vocábulos` : undefined}
    >
      {vocabData.length === 0 ? (
        <EmptyState icon="ChartBar" title="Sem vocabulário" description="A API não devolveu a tipologia vocabular." className="mt-0 border-0 bg-transparent py-6" />
      ) : (
        <ul className="flex flex-col gap-3">
          {vocabData.map((item) => {
            const color = VOCAB_PALETTE[item.name] ?? VOCAB_FALLBACK;
            const pct = shareOf(item.value, total);
            return (
              <li key={item.name}>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-foreground">{item.name}</span>
                  <span className="flex items-center gap-2 text-xs">
                    <span className="tabular-nums text-muted-foreground">{formatNumber(item.value)} vocábulos</span>
                    <span
                      className="rounded px-1.5 py-0.5 font-semibold tabular-nums"
                      style={{ background: `${color}20`, color }}
                    >
                      {formatPercent(pct)}
                    </span>
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: color }} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </ChartCard>
  );
}
