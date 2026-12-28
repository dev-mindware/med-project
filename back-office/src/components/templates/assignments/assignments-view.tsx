"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { TitleList } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useAssignments,
  useAssignmentsSummary,
  useAssignmentMutations,
  usePreviewAssignment,
} from "@/hooks/use-assignments";
import { usePagination } from "@/hooks/common";
import type { UserResponse } from "@/types";
import type {
  AssignmentModule,
  AssignmentVocabularyScope,
  ReviewAssignmentBatch,
} from "@/types/assignments";
import {
  ArrowRight,
  Layers,
  Plus,
  RefreshCw,
  RotateCcw,
  Users,
  CheckCircle2,
  Clock,
} from "lucide-react";

const MODULE_OPTIONS: { value: AssignmentModule; label: string; hasVonalp: boolean }[] = [
  { value: "ENTRY", label: "Entradas", hasVonalp: true },
  { value: "TOPONYM", label: "Topónimos", hasVonalp: true },
  { value: "ANTHROPONYM", label: "Antropónimos", hasVonalp: true },
  { value: "FOREIGNISM", label: "Estrangeirismos", hasVonalp: true },
  { value: "NEOLOGISM", label: "Neologismos", hasVonalp: true },
  { value: "VOLNA", label: "VOLNA (Línguas Nacionais)", hasVonalp: false },
];

const SCOPE_OPTIONS: { value: AssignmentVocabularyScope; label: string }[] = [
  { value: "ALL", label: "Todos os registos" },
  { value: "VONALP", label: "Apenas VONALP" },
  { value: "VONALP_EP", label: "Apenas VONALP-EP" },
];

const STATUS_OPTIONS = [
  { value: "PENDING_APPROVAL", label: "Pendentes de aprovação" },
  { value: "DRAFT", label: "Rascunhos" },
  { value: "NEEDS_CORRECTION", label: "Por corrigir" },
  { value: "ALL", label: "Qualquer estado" },
];

const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Administrador",
  SUPERVISOR: "Supervisor",
  OPERATOR: "Operador",
};

export function AssignmentsView() {
  const { data: batches = [], isLoading } = useAssignments();
  const { data: summary } = useAssignmentsSummary();
  const { createBatch, reassignBatch, revokeBatch } = useAssignmentMutations();

  const { data: users = [] } = usePagination<UserResponse>({
    endpoint: "/users",
    queryKey: ["users-lookup-all"],
    queryParams: { page: 1, limit: 100, isActive: "true" },
    staleTime: 5 * 60 * 1000,
    prefetchNextPage: false,
  });

  // Create modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [assigneeId, setAssigneeId] = useState("");
  const [module, setModule] = useState<AssignmentModule>("ENTRY");
  const [vocabularyScope, setVocabularyScope] =
    useState<AssignmentVocabularyScope>("ALL");
  const [approvalStatus, setApprovalStatus] = useState("PENDING_APPROVAL");
  const [letter, setLetter] = useState("");
  const [quantity, setQuantity] = useState("500");
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");

  // Reassign modal state
  const [reassignTarget, setReassignTarget] =
    useState<ReviewAssignmentBatch | null>(null);
  const [newAssigneeId, setNewAssigneeId] = useState("");

  // Revoke modal state
  const [revokeTarget, setRevokeTarget] =
    useState<ReviewAssignmentBatch | null>(null);

  const selectedModuleMeta = useMemo(
    () => MODULE_OPTIONS.find((m) => m.value === module)!,
    [module]
  );

  const previewPayload = useMemo(
    () => ({
      module,
      vocabularyScope: selectedModuleMeta.hasVonalp ? vocabularyScope : "ALL",
      approvalStatus: approvalStatus === "ALL" ? undefined : approvalStatus,
      letter: letter.trim() || undefined,
    }),
    [module, selectedModuleMeta.hasVonalp, vocabularyScope, approvalStatus, letter]
  );

  const { data: preview, isFetching: isPreviewLoading } = usePreviewAssignment(
    previewPayload,
    createOpen
  );

  const handleCreate = () => {
    const qty = parseInt(quantity, 10);
    if (!assigneeId || !qty || qty < 1) return;
    createBatch.mutate(
      {
        ...previewPayload,
        assigneeId,
        quantity: qty,
        title: title.trim() || undefined,
        notes: notes.trim() || undefined,
      },
      {
        onSuccess: () => {
          setCreateOpen(false);
          setTitle("");
          setNotes("");
          setLetter("");
        },
      }
    );
  };

  const handleReassign = () => {
    if (!reassignTarget || !newAssigneeId) return;
    reassignBatch.mutate(
      {
        batchId: reassignTarget.id,
        newAssigneeId,
        onlyPending: true,
      },
      {
        onSuccess: () => {
          setReassignTarget(null);
          setNewAssigneeId("");
        },
      }
    );
  };

  const handleRevoke = () => {
    if (!revokeTarget) return;
    revokeBatch.mutate(
      { batchId: revokeTarget.id, onlyUnapproved: true },
      { onSuccess: () => setRevokeTarget(null) }
    );
  };

  return (
    <div className="mt-6 space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <TitleList
          title="Atribuição de Lotes"
          suTitle="Distribua lotes exclusivos de registos por utilizador e acompanhe o progresso da revisão."
        />
        <Button onClick={() => setCreateOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Atribuir Lote
        </Button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              <span>Lotes Activos</span>
              <Layers className="h-4 w-4 text-primary" />
            </CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {(summary?.activeBatchesCount ?? 0).toLocaleString("pt-PT")}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Em execução pela equipa
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              <span>Utilizadores com Lotes</span>
              <Users className="h-4 w-4 text-primary" />
            </CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {(summary?.activeAssigneesCount ?? 0).toLocaleString("pt-PT")}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Supervisores e operadores activos
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              <span>Pendentes em Lotes</span>
              <Clock className="h-4 w-4 text-amber-500" />
            </CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {(summary?.totalPending ?? 0).toLocaleString("pt-PT")}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            De {(summary?.totalAssigned ?? 0).toLocaleString("pt-PT")} atribuídos
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              <span>Progresso Global</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {summary?.overallProgressPercent ?? 0}%
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {(summary?.totalReviewed ?? 0).toLocaleString("pt-PT")} registos revistos
          </CardContent>
        </Card>
      </div>

      {/* Lista de Lotes */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Lotes Distribuídos</CardTitle>
          <CardDescription>
            Cada registo pertence exclusivamente a um lote activo até ser concluído, reatribuído ou revogado.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              A carregar lotes...
            </p>
          ) : batches.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-muted-foreground">
                Ainda não existem lotes distribuídos.
              </p>
              <Button variant="outline" onClick={() => setCreateOpen(true)}>
                <Plus className="h-4 w-4 mr-1.5" />
                Criar primeiro lote
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-xs text-muted-foreground">
                    <th className="py-2.5 pr-4 font-medium">Lote</th>
                    <th className="py-2.5 pr-4 font-medium">Responsável</th>
                    <th className="py-2.5 pr-4 font-medium">Módulo / Âmbito</th>
                    <th className="py-2.5 pr-4 font-medium">Progresso</th>
                    <th className="py-2.5 pr-4 font-medium">Estado</th>
                    <th className="py-2.5 text-right font-medium">Acções</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {batches.map((b) => (
                    <tr key={b.id} className="align-middle">
                      <td className="py-3 pr-4">
                        <div className="font-medium text-foreground">
                          {b.title}
                        </div>
                        {b.notes && (
                          <div className="text-xs text-muted-foreground truncate max-w-xs">
                            {b.notes}
                          </div>
                        )}
                      </td>
                      <td className="py-3 pr-4">
                        <div className="font-medium">{b.assignee.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {ROLE_LABELS[b.assignee.role] || b.assignee.role}
                        </div>
                      </td>
                      <td className="py-3 pr-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant="outline">{b.moduleLabel}</Badge>
                          {b.vocabularyScope !== "ALL" && (
                            <Badge variant="secondary">
                              {b.vocabularyScope === "VONALP_EP"
                                ? "VONALP-EP"
                                : "VONALP"}
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="py-3 pr-4 min-w-[180px]">
                        <div className="flex items-center justify-between text-xs mb-1 tabular-nums">
                          <span>
                            {b.progress.reviewed.toLocaleString("pt-PT")} /{" "}
                            {b.progress.total.toLocaleString("pt-PT")}
                          </span>
                          <span className="font-semibold">
                            {b.progress.progressPercent}%
                          </span>
                        </div>
                        <Progress value={b.progress.progressPercent} className="h-2" />
                      </td>
                      <td className="py-3 pr-4">
                        <Badge
                          variant={
                            b.status === "ACTIVE"
                              ? "success"
                              : b.status === "REVOKED"
                                ? "destructive"
                                : "secondary"
                          }
                        >
                          {b.status === "ACTIVE"
                            ? "Activo"
                            : b.status === "REVOKED"
                              ? "Revogado"
                              : "Concluído"}
                        </Badge>
                      </td>
                      <td className="py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {b.status === "ACTIVE" && (
                            <>
                              <Button asChild size="sm" variant="outline">
                                <Link
                                  href={`${b.moduleRoute}?assignmentBatchId=${b.id}`}
                                >
                                  Ver
                                  <ArrowRight className="h-3.5 w-3.5 ml-1" />
                                </Link>
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setReassignTarget(b);
                                  setNewAssigneeId("");
                                }}
                              >
                                <RefreshCw className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => setRevokeTarget(b)}
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                              </Button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog: Criar Novo Lote */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Atribuir Novo Lote de Dados</DialogTitle>
            <DialogDescription>
              Os registos seleccionados ficam exclusivos para o utilizador escolhido até conclusão ou revogação.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Utilizador Responsável *
              </label>
              <Select value={assigneeId} onValueChange={setAssigneeId}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccione um utilizador..." />
                </SelectTrigger>
                <SelectContent>
                  {users.map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      {u.name} ({(u.role && ROLE_LABELS[u.role]) || u.role || "Utilizador"})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">
                  Módulo *
                </label>
                <Select
                  value={module}
                  onValueChange={(v) => setModule(v as AssignmentModule)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {MODULE_OPTIONS.map((m) => (
                      <SelectItem key={m.value} value={m.value}>
                        {m.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedModuleMeta.hasVonalp && (
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Subconjunto Vocabular
                  </label>
                  <Select
                    value={vocabularyScope}
                    onValueChange={(v) =>
                      setVocabularyScope(v as AssignmentVocabularyScope)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SCOPE_OPTIONS.map((s) => (
                        <SelectItem key={s.value} value={s.value}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">
                  Estado dos Registos
                </label>
                <Select value={approvalStatus} onValueChange={setApprovalStatus}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">
                  Letra Inicial (opcional)
                </label>
                <Input
                  value={letter}
                  onChange={(e) => setLetter(e.target.value.slice(0, 1).toUpperCase())}
                  placeholder="Ex: A, B, C..."
                  maxLength={1}
                />
              </div>
            </div>

            {/* Pré-visualização em tempo real */}
            <div className="rounded-xs border bg-muted/40 px-3.5 py-2.5 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                Disponíveis sem atribuição:
              </span>
              <span className="font-semibold tabular-nums text-foreground">
                {isPreviewLoading
                  ? "A calcular..."
                  : `${(preview?.availableCount ?? 0).toLocaleString("pt-PT")} registos`}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">
                  Quantidade a Atribuir *
                </label>
                <Input
                  type="number"
                  min={1}
                  max={50000}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="Ex: 5000"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">
                  Título do Lote (opcional)
                </label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex: Revisão Letra A — Q1"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Instruções / Notas (opcional)
              </label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                placeholder="Notas para o responsável deste lote..."
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCreateOpen(false)}
              disabled={createBatch.isPending}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleCreate}
              disabled={
                createBatch.isPending ||
                !assigneeId ||
                !quantity ||
                parseInt(quantity, 10) < 1 ||
                (preview?.availableCount ?? 0) === 0
              }
            >
              {createBatch.isPending ? "A atribuir..." : "Confirmar Atribuição"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog: Reatribuir Lote */}
      <Dialog
        open={Boolean(reassignTarget)}
        onOpenChange={(open) => !open && setReassignTarget(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reatribuir Lote</DialogTitle>
            <DialogDescription>
              Os registos ainda não aprovados de &ldquo;{reassignTarget?.title}&rdquo; serão transferidos para o novo responsável.
            </DialogDescription>
          </DialogHeader>

          <div className="py-2 space-y-2">
            <label className="text-xs font-medium text-foreground">
              Novo Responsável
            </label>
            <Select value={newAssigneeId} onValueChange={setNewAssigneeId}>
              <SelectTrigger>
                <SelectValue placeholder="Seleccione o novo utilizador..." />
              </SelectTrigger>
              <SelectContent>
                {users
                  .filter((u) => u.id !== reassignTarget?.assigneeId)
                  .map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      {u.name} ({(u.role && ROLE_LABELS[u.role]) || u.role || "Utilizador"})
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setReassignTarget(null)}
              disabled={reassignBatch.isPending}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleReassign}
              disabled={reassignBatch.isPending || !newAssigneeId}
            >
              {reassignBatch.isPending ? "A transferir..." : "Transferir Lote"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* AlertDialog: Revogar Lote */}
      <AlertDialog
        open={Boolean(revokeTarget)}
        onOpenChange={(open) => !open && setRevokeTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Revogar lote de atribuição?</AlertDialogTitle>
            <AlertDialogDescription>
              Os registos ainda não aprovados do lote &ldquo;{revokeTarget?.title}&rdquo; voltarão a ficar disponíveis no acervo para nova distribuição.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={revokeBatch.isPending}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleRevoke();
              }}
              disabled={revokeBatch.isPending}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {revokeBatch.isPending ? "A revogar..." : "Confirmar Revogação"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
