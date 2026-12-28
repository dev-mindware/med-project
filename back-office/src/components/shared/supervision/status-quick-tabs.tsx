"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useModuleStatusCounts } from "@/hooks/common/use-bulk-supervision";
import type { SupervisionModule } from "@/services/bulk-supervision-service";

interface StatusQuickTabsProps {
  module: SupervisionModule;
  value?: string | null;
  onChange: (status: string | null) => void;
}

const STATUS_TABS = [
  { key: "ALL", label: "Todos" },
  { key: "PENDING_APPROVAL", label: "Pendentes" },
  { key: "NEEDS_CORRECTION", label: "Por Corrigir" },
  { key: "DRAFT", label: "Rascunhos" },
  { key: "APPROVED", label: "Aprovados" },
  { key: "REJECTED", label: "Rejeitados" },
] as const;

export function StatusQuickTabs({
  module,
  value,
  onChange,
}: StatusQuickTabsProps) {
  const { data: counts } = useModuleStatusCounts(module);
  const currentTab = value || "ALL";

  const getCount = (key: (typeof STATUS_TABS)[number]["key"]) => {
    if (!counts) return null;
    if (key === "ALL") return counts.total;
    return counts[key] ?? 0;
  };

  return (
    <div className="mb-4 -mx-1 overflow-x-auto px-1 pb-1">
      <Tabs
        value={currentTab}
        onValueChange={(next) => onChange(next === "ALL" ? null : next)}
      >
        <TabsList className="h-auto w-max gap-1 p-1">
          {STATUS_TABS.map((tab) => {
            const cnt = getCount(tab.key);
            return (
              <TabsTrigger key={tab.key} value={tab.key} className="gap-1.5">
                <span>{tab.label}</span>
                {cnt !== null && (
                  <Badge variant="secondary" className="tabular-nums">
                    {cnt.toLocaleString("pt-PT")}
                  </Badge>
                )}
              </TabsTrigger>
            );
          })}
        </TabsList>
      </Tabs>
    </div>
  );
}

