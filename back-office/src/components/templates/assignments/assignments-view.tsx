"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Action,
  ButtonOnlyAction,
  Column,
  EmptyState,
  GenericTable,
  ListPageSkeleton,
  RequestError,
  TitleList,
} from "@/components";
import { ItemRoleBadge } from "@/components/common/badges";
import { ListFilterBar, PaginatedSelect } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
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
  useAssignmentMutations,
  usePreviewAssignment,
} from "@/hooks/use-assignments";
import { usePagination, useURLSearchParams } from "@/hooks/common";
import { formatDateTime } from "@/utils";
import { normalize } from "@/utils/normalize-string";
import type { UserResponse } from "@/types";
import type {
  AssignmentModule,
  AssignmentVocabularyScope,
  ReviewAssignmentBatch,
} from "@/types/assignments";
import { Plus } from "lucide-react";

const MODULE_OPTIONS: {
  value: AssignmentModule;
  label: string;
  hasVonalp: boolean;
}[] = [
  { value: "ENTRY", label: "Entradas", hasVonalp: true },
  { value: "TOPONYM", label: "Topónimos", hasVonalp: true },
  { value: "ANTHROPONYM", label: "Antropónimos", hasVonalp: true },
  { value: "FOREIGNISM", label: "Estrangeirismos", hasVonalp: true },
  { value: "NEOLOGISM", label: "Neologismos", hasVonalp: true },
  { value: "VOLNA", label: "VOLNA", hasVonalp: false },
];

const BATCH_STATUS_OPTIONS = [
  { label: "Activo", value: "ACTIVE" },
  { label: "Concluído", value: "COMPLETED" },
  { label: "Revogado", value: "REVOKED" },
];

const SCOPE_OPTIONS: { value: AssignmentVocabularyScope; label: string }[] = [
  { value: "ALL", label: "Todos os registos" },
  { value: "VONALP", label: "Apenas VONALP" },
  { value: "VONALP_EP", label: "Apenas VONALP-EP" },
];

const RECORD_STATUS_OPTIONS = [
  { value: "PENDING_APPROVAL", label: "Pendentes de aprovação" },
  { value: "DRAFT", label: "Rascunhos" },
  { value: "NEEDS_CORRECTION", label: "Por corrigir" },
  { value: "ALL", label: "Qualquer estado" },
];

const SORT_OPTIONS = [
  { label: "Data de criação", value: "createdAt" },
  { label: "Progresso (%)", value: "progress" },
  { label: "Total de registos", value: "assignedCount" },
];

const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Administrador",
  SUPERVISOR: "Supervisor",
  OPERATOR: "Operador",
};

const PAGE_SIZE = 20;

export function AssignmentsView() {
  const router = useRouter();
  const { getParam, setParams, clearParams, page, setPage } =
    useURLSearchParams("assignments");

  const search = getParam("search");
  const filterModule = getParam("module");
  const filterStatus = getParam("status");
  const filterAssigneeId = getParam("assigneeId");
  const orderBy = getParam("orderBy");
  const orderDirection = getParam("orderDirection") as "asc" | "desc" | null;

  const {
    data: rawBatches = [],
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useAssignments({
    module: filterModule || undefined,
    status: filterStatus || undefined,
    assigneeId: filterAssigneeId || undefined,
  });

  const { createBatch, reassignBatch, revokeBatch } = useAssignmentMutations();

  const [usersPage, setUsersPage] = useState(1);
  const {
    data: users = [],
    totalPages: usersTotalPages,
    isLoading: isLoadingUsers,
  } = usePagination<UserResponse>({
    endpoint: "/users",
    queryKey: ["users-lookup-all"],
    queryParams: { page: usersPage, limit: 50, isActive: "true" },
    staleTime: 5 * 60 * 1000,
    prefetchNextPage: false,
  });

  const usersOptions = users.map((u) => ({ label: u.name, value: u.id }));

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

  // Reassign / Revoke modal state
  const [reassignTarget, setReassignTarget] =
    useState<ReviewAssignmentBatch | null>(null);
  const [newAssigneeId, setNewAssigneeId] = useState("");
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
    [
      module,
      selectedModuleMeta.hasVonalp,
      vocabularyScope,
      approvalStatus,
      letter,
    ]
  );

  const { data: preview, isFetching: isPreviewLoading } = usePreviewAssignment(
    previewPayload,
    createOpen
  );

  // Client-side search + sort + pagination sobre os lotes devolvidos
  const processedBatches = useMemo(() => {
    let list = [...rawBatches];
    const q = normalize((search ?? "").trim());
    if (q) {
      list = list.filter(
        (b) =>
          normalize(b.title).includes(q) ||
          normalize(b.assignee.name).includes(q) ||
          normalize(b.moduleLabel).includes(q) ||
          normalize(b.notes ?? "").includes(q)
      );
    }

    if (orderBy) {
      const dir = orderDirection === "asc" ? 1 : -1;
      list.sort((a, b) => {
        if (orderBy === "progress") {
          return (a.progress.progressPercent - b.progress.progressPercent) * dir;
        }
        if (orderBy === "assignedCount") {
          return (a.progress.total - b.progress.total) * dir;
        }
        return (
          (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) *
          dir
        );
      });
    }

    return list;
  }, [rawBatches, search, orderBy, orderDirection]);

  const total = processedBatches.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = processedBatches.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const hasActiveFilters = Boolean(
    search || filterModule || filterStatus || filterAssigneeId || orderBy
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

  const columns: Column<ReviewAssignmentBatch>[] = [
    {
      key: "title",
      header: "Lote",
      render: (_, item) => (
        <div className="flex flex-col gap-0.5">
          <span className="font-semibold text-foreground text-sm">
            {item.title}
          </span>
          {item.notes && (
            <span className="text-xs text-muted-foreground line-clamp-1 max-w-xs">
              {item.notes}
            </span>
          )}
        </div>
      ),
    },
    {
      key: "assignee",
      header: "Responsável",
      render: (_, item) => (
        <div className="flex flex-col gap-1 items-start">
          <span className="text-sm font-medium text-foreground">
            {item.assignee.name}
          </span>
          <ItemRoleBadge role={item.assignee.role} />
        </div>
      ),
    },
    {
      key: "module",
      header: "Módulo / Âmbito",
      render: (_, item) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="outline">{item.moduleLabel}</Badge>
          {item.vocabularyScope !== "ALL" && (
            <Badge variant="secondary">
              {item.vocabularyScope === "VONALP_EP" ? "VONALP-EP" : "VONALP"}
            </Badge>
          )}
        </div>
      ),
    },
    {
      key: "progress",
      header: "Progresso",
      render: (_, item) => (
        <div className="min-w-[160px] space-y-1">
          <div className="flex items-center justify-between text-xs tabular-nums">
            <span className="text-muted-foreground">
              {item.progress.reviewed.toLocaleString("pt-PT")} /{" "}
              {item.progress.total.toLocaleString("pt-PT")}
            </span>
            <span className="font-semibold text-foreground">
              {item.progress.progressPercent}%
            </span>
          </div>
          <Progress value={item.progress.progressPercent} className="h-1.5" />
        </div>
      ),
    },
    {
      key: "createdAt",
      header: "Criado em",
      render: (_, item) => (
        <span className="text-sm text-foreground">
          {formatDateTime(item.createdAt)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Estado",
      render: (_, item) => (
        <Badge
          variant={
            item.status === "ACTIVE"
              ? "success"
              : item.status === "REVOKED"
                ? "destructive"
                : "secondary"
          }
        >
          {item.status === "ACTIVE"
            ? "Activo"
            : item.status === "REVOKED"
              ? "Revogado"
              : "Concluído"}
        </Badge>
      ),
    },
    {
      key: "action",
      header: "Acção",
      render: (_, item) => {
        const actions: Action<ReviewAssignmentBatch>[] = [
          {
            label: "Ver registos do lote",
            onClick: (b) =>
              router.push(`${b.moduleRoute}?assignmentBatchId=${b.id}`),
            icon: "Eye",
            variant: "default",
          },
        ];

        if (item.status === "ACTIVE") {
          actions.push(
            {
              label: "Reatribuir responsável",
              onClick: (b) => {
                setReassignTarget(b);
                setNewAssigneeId("");
              },
              icon: "RefreshCw",
              variant: "default",
            },
            {
              label: "Revogar lote",
              onClick: (b) => setRevokeTarget(b),
              icon: "Trash2",
              variant: "destructive",
            }
          );
        }

        return <ButtonOnlyAction data={item} actions={actions} />;
      },
    },
  ];

  if (isError) {
    return (
      <RequestError refetch={refetch} message="Erro ao carregar os lotes" />
    );
  }

  return (
    <div className="mt-6 space-y-8">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
        <TitleList
          title="Atribuição de Lotes"
          suTitle="Distribua lotes exclusivos de registos por utilizador e acompanhe a revisão"
        />
        <Button onClick={() => setCreateOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Atribuir Lote
        </Button>
      </div>

      <ListFilterBar
        prefix="assignments"
        search={search}
        onSearchChange={(val) => setParams({ search: val })}
        searchPlaceholder="Pesquisar lotes ou responsáveis..."
        filters={[
          {
            key: "module",
            label: "Módulo",
            icon: "BookOpen",
            options: MODULE_OPTIONS.map((m) => ({
              label: m.label,
              value: m.value,
            })),
            value: filterModule,
            onChange: (val) => setParams({ module: val }),
          },
          {
            key: "status",
            label: "Estado",
            icon: "Activity",
            options: BATCH_STATUS_OPTIONS,
            value: filterStatus,
            onChange: (val) => setParams({ status: val }),
          },
        ]}
        sorts={SORT_OPTIONS}
        orderBy={orderBy}
        orderDirection={orderDirection}
        onSortChange={(ob, od) =>
          setParams({ orderBy: ob, orderDirection: od })
        }
        extraControls={
          <PaginatedSelect
            options={[
              { label: "Todos os responsáveis", value: "" },
              ...usersOptions,
            ]}
            value={filterAssigneeId}
            onChange={(val) => setParams({ assigneeId: val || null })}
            isLoading={isLoadingUsers}
            pagination={{ page: usersPage, totalPages: usersTotalPages || 1 }}
            onPageChange={setUsersPage}
            placeholder="Responsável..."
            className="w-full sm:w-[180px]"
          />
        }
        extraActiveCount={filterAssigneeId ? 1 : 0}
        onApplyBatch={(patch) => setParams(patch)}
        onClearAll={() => clearParams()}
        hasActiveFilters={hasActiveFilters}
      />

      {isLoading && pageItems.length === 0 ? (
        <ListPageSkeleton cols={7} />
      ) : pageItems.length > 0 ? (
        <div
          className={
            isFetching
              ? "opacity-60 transition-opacity duration-150"
              : "transition-opacity duration-150"
          }
        >
          <GenericTable<ReviewAssignmentBatch>
            page={safePage}
            data={pageItems}
            columns={columns}
            total={total}
            totalPages={totalPages}
            setPage={setPage}
            goToNextPage={() => setPage(Math.min(safePage + 1, totalPages))}
            goToPreviousPage={() => setPage(Math.max(safePage - 1, 1))}
            emptyMessage="Nenhum lote encontrado"
          />
        </div>
      ) : (
        <EmptyState
          title="Nenhum Lote Encontrado"
          description="Atribua um novo lote de registos a um supervisor ou operador"
          icon="Layers"
        />
      )}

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
                      {u.name} (
                      {(u.role && ROLE_LABELS[u.role]) ||
                        u.role ||
                        "Utilizador"}
                      )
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
                    {RECORD_STATUS_OPTIONS.map((s) => (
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
                  onChange={(e) =>
                    setLetter(e.target.value.slice(0, 1).toUpperCase())
                  }
                  placeholder="Ex: A, B, C..."
                  maxLength={1}
                />
              </div>
            </div>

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
                      {u.name} (
                      {(u.role && ROLE_LABELS[u.role]) ||
                        u.role ||
                        "Utilizador"}
                      )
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
