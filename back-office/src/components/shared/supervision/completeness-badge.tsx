"use client";

import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { evaluateCompleteness } from "@/utils/completeness";
import type { SupervisionModule } from "@/services/bulk-supervision-service";
import { AlertTriangle, CheckCircle2 } from "lucide-react";

interface CompletenessBadgeProps {
  module: SupervisionModule;
  item: Record<string, any>;
}

export function CompletenessBadge({ module, item }: CompletenessBadgeProps) {
  const { isComplete, missingFields } = evaluateCompleteness(module, item);

  if (isComplete) {
    return (
      <Badge variant="success">
        <CheckCircle2 className="h-3 w-3" />
        Completo
      </Badge>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge variant="pending">
          <AlertTriangle className="h-3 w-3" />
          {missingFields.length} em falta
        </Badge>
      </TooltipTrigger>
      <TooltipContent>
        <p className="font-semibold mb-1">Campos em falta:</p>
        <ul className="list-disc pl-4 space-y-0.5 text-xs">
          {missingFields.map((field) => (
            <li key={field}>{field}</li>
          ))}
        </ul>
      </TooltipContent>
    </Tooltip>
  );
}

