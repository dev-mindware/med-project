"use client";

import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type {
  AssignmentsSummary,
  ReviewAssignmentBatch,
} from "@/types/assignments";
import { ArrowRight, Layers, Plus } from "lucide-react";

const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Administrador",
  SUPERVISOR: "Supervisor",
  OPERATOR: "Operador",
};

export function MyAssignedBatchesCard({
  batches,
}: {
  batches: Array<
    Pick<
      ReviewAssignmentBatch,
      | "id"
      | "title"
      | "moduleLabel"
      | "moduleRoute"
      | "vocabularyScope"
      | "notes"
      | "progress"
    >
  >;
}) {
  if (!batches || batches.length === 0) return null;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Layers className="h-4 w-4 text-primary" />
          Os Meus Lotes Atribuídos
        </CardTitle>
        <CardDescription>
          Só pode analisar e rever os registos pertencentes aos lotes abaixo.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {batches.map((b) => (
          <div
            key={b.id}
            className="rounded-xs border bg-card p-4 flex flex-col justify-between gap-3"
          >
            <div className="space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <h4 className="font-semibold text-sm text-foreground leading-snug">
                  {b.title}
                </h4>
                <Badge variant="outline">{b.moduleLabel}</Badge>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {b.vocabularyScope !== "ALL" && (
                  <Badge variant="secondary">
                    {b.vocabularyScope === "VONALP_EP" ? "VONALP-EP" : "VONALP"}
                  </Badge>
                )}
                <Badge variant="pending">
                  {b.progress.pending.toLocaleString("pt-PT")} pendentes
                </Badge>
                <Badge variant="success">
                  {b.progress.approved.toLocaleString("pt-PT")} aprovados
                </Badge>
              </div>
              {b.notes && (
                <p className="text-xs text-muted-foreground">{b.notes}</p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs tabular-nums">
                <span className="text-muted-foreground">
                  {b.progress.reviewed.toLocaleString("pt-PT")} de{" "}
                  {b.progress.total.toLocaleString("pt-PT")} revistos
                </span>
                <span className="font-semibold">
                  {b.progress.progressPercent}%
                </span>
              </div>
              <Progress value={b.progress.progressPercent} className="h-2" />
              <div className="pt-1">
                <Button asChild size="sm" className="w-full gap-1.5">
                  <Link
                    href={`${b.moduleRoute}?assignmentBatchId=${b.id}&approvalStatus=PENDING_APPROVAL`}
                  >
                    Continuar Revisão
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export function AdminAssignmentsOverviewCard({
  overview,
}: {
  overview?: AssignmentsSummary | null;
}) {
  if (!overview) return null;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
        <div>
          <CardTitle className="text-base flex items-center gap-2">
            <Layers className="h-4 w-4 text-primary" />
            Distribuição de Lotes por Equipa
          </CardTitle>
          <CardDescription>
            {overview.activeBatchesCount > 0
              ? `${overview.activeBatchesCount} lote(s) activo(s) · ${overview.totalReviewed.toLocaleString("pt-PT")} / ${overview.totalAssigned.toLocaleString("pt-PT")} revistos (${overview.overallProgressPercent}%)`
              : "Ainda sem lotes activos distribuídos pela equipa."}
          </CardDescription>
        </div>
        <Button asChild size="sm" variant="outline" className="gap-1.5">
          <Link href="/administration/assignments">
            <Plus className="h-3.5 w-3.5" />
            Gerir Lotes
          </Link>
        </Button>
      </CardHeader>
      {overview.assignees.length > 0 && (
        <CardContent className="space-y-3">
          {overview.assignees.slice(0, 6).map((a) => (
            <div key={a.userId} className="space-y-1">
              <div className="flex items-center justify-between text-xs gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-medium text-foreground truncate">
                    {a.name}
                  </span>
                  <Badge variant="outline">
                    {ROLE_LABELS[a.role] || a.role}
                  </Badge>
                </div>
                <span className="text-muted-foreground tabular-nums shrink-0">
                  {a.reviewed.toLocaleString("pt-PT")} /{" "}
                  {a.totalAssigned.toLocaleString("pt-PT")} ({a.progressPercent}
                  %)
                </span>
              </div>
              <Progress value={a.progressPercent} className="h-1.5" />
            </div>
          ))}
        </CardContent>
      )}
    </Card>
  );
}
