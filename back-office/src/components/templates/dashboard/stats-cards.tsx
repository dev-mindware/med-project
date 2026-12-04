"use client";

import { useDashboardStats } from "@/hooks";
import { EmptyState, Icon, type IconName } from "@/components";
import { Card, CardContent } from "@/components/ui/card";
import { DynamicMetricCardSkeleton } from "@/components/common/skeletons";
import { formatNumber, formatPercent, isPercentLabel, toPercentScale } from "@/lib/format-stats";

/**
 * Fallback descriptions for each card label sent by the API.
 * If the API already provides `description`, that takes priority.
 */
const CARD_DESCRIPTIONS: Record<string, string> = {
  // Entries / Entradas
  "Entradas":          "Total de entradas linguísticas registadas",
  "Total de Entradas": "Total de entradas linguísticas registadas",

  // Toponyms / Topónimos
  "Topónimos":          "Nomes de lugares catalogados no sistema",
  "Total de Topónimos": "Nomes de lugares catalogados no sistema",

  // Anthroponyms / Antropónimos
  "Antropónimos":          "Nomes próprios e patronímicos registados",
  "Total de Antropónimos": "Nomes próprios e patronímicos registados",

  // Foreignisms / Estrangeirismos
  "Estrangeirismos":          "Vocábulos de origem estrangeira documentados",
  "Total de Estrangeirismos": "Vocábulos de origem estrangeira documentados",

  // Users
  "Utilizadores":          "Utilizadores registados na plataforma",
  "Total de Utilizadores": "Utilizadores registados na plataforma",

  // Operators
  "Operadores":          "Operadores com acesso à plataforma",
  "Total de Operadores": "Operadores com acesso à plataforma",

  // Pending
  "Pendentes":           "Registos aguardando revisão editorial",
  "Em Revisão":          "Registos em processo de validação",
  "Aprovados":           "Registos validados e publicados",
  "Rascunhos":           "Registos em elaboração pelos operadores",

  // Events
  "Eventos":             "Eventos académicos e culturais programados",
  "Total de Eventos":    "Eventos académicos e culturais programados",

  // Corpus & Quality
  "Total do Acervo":     "Total de entradas linguísticas catalogadas",
  "Documentos Fonte":    "Obras e documentos oficiais catalogados",
  "Ocorrências no Corpus": "Citações e ocorrências textuais documentadas",
  "Conformidade AO45":   "Rigor fonológico, silábico e etimológico",
};

function cleanDescription(desc?: string, label?: string): string | undefined {
  if (desc) {
    return desc
      .replace(/1:N/gi, "documentada")
      .replace(/proveniência 1:N/gi, "proveniência documental");
  }
  return label ? CARD_DESCRIPTIONS[label] : undefined;
}

const ACCENTS = [
  { bar: "bg-blue-500", icon: "bg-blue-500/10 text-blue-600 dark:text-blue-400" },
  { bar: "bg-emerald-500", icon: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" },
  { bar: "bg-violet-500", icon: "bg-violet-500/10 text-violet-600 dark:text-violet-400" },
  { bar: "bg-amber-500", icon: "bg-amber-500/10 text-amber-600 dark:text-amber-400" },
  { bar: "bg-sky-500", icon: "bg-sky-500/10 text-sky-600 dark:text-sky-400" },
  { bar: "bg-pink-500", icon: "bg-pink-500/10 text-pink-600 dark:text-pink-400" },
];

/** Grelha que se ajusta sozinha: tantas colunas quantas couberem (mín. 10,5 rem por cartão). */
const KPI_GRID = "grid grid-cols-[repeat(auto-fit,minmax(10.5rem,1fr))] gap-3";

interface KpiCardProps {
  label: string;
  value: number;
  icon: IconName;
  description?: string;
  accent: (typeof ACCENTS)[number];
}

function KpiCard({ label, value, icon, description, accent }: KpiCardProps) {
  // Indicadores percentuais mostram sempre o símbolo "%" e uma barra de progresso.
  const percent = isPercentLabel(label) ? Math.min(100, toPercentScale(value)) : null;

  return (
    <Card className="relative gap-0 overflow-hidden border py-0 shadow-none">
      <span className={`absolute inset-y-0 left-0 w-1 ${accent.bar}`} aria-hidden="true" />
      <CardContent className="flex flex-col gap-2 p-3 pl-4">
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs font-semibold text-muted-foreground" title={label}>{label}</p>
          <div className={`shrink-0 rounded-md p-1.5 ${accent.icon}`}>
            <Icon name={icon} className="h-3.5 w-3.5" />
          </div>
        </div>

        <p className="text-2xl font-bold tabular-nums tracking-tight text-foreground">
          {percent !== null ? formatPercent(percent) : formatNumber(value)}
        </p>

        {percent !== null && (
          <div
            className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-valuenow={Math.round(percent)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={label}
          >
            <div className={`h-full rounded-full ${accent.bar}`} style={{ width: `${percent}%` }} />
          </div>
        )}

        {description && <p className="line-clamp-2 text-[11px] leading-snug text-muted-foreground" title={description}>{description}</p>}
      </CardContent>
    </Card>
  );
}

export function StatsCards() {
  const { data, isLoading } = useDashboardStats();

  if (isLoading) {
    return (
      <div className={KPI_GRID}>
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <DynamicMetricCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  const cards = data?.cards || [];

  if (cards.length === 0) {
    return (
      <EmptyState
        icon="ChartBar"
        title="Sem métricas disponíveis"
        description="Ainda não existem dados suficientes para apresentar os indicadores."
        className="mt-0"
      />
    );
  }

  return (
    <div className={KPI_GRID}>
      {cards.map((card, index) => (
        <KpiCard
          key={`${card.label}-${index}`}
          label={card.label}
          value={card.value}
          icon={card.icon as IconName}
          description={cleanDescription(card.description, card.label)}
          accent={ACCENTS[index % ACCENTS.length]}
        />
      ))}
    </div>
  );
}
