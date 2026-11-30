"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { apiFetch, NETWORK_ERROR_MESSAGE } from "@/lib/api-client";
import { JOB_STATUS_BADGE, JOB_STATUS_LABEL } from "@/lib/labels";
import { cn } from "@/lib/cn";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge, Button, ButtonLink, Card, CardListSkeleton, EmptyState, ErrorState, Notice, focusRing } from "@/components/ui";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ViewSwitcher } from "./ViewSwitcher";

interface RecruiterJobListItem {
  id: string;
  title: string;
  status: "DRAFT" | "PUBLISHED" | "CLOSED";
  candidateCount: number;
  createdAt: string;
  archived: boolean;
}

type JobAction = "delete" | "reopen" | "archive" | "unarchive";

// Confirmação e chamada de cada ação; a regra de cada uma está em src/server/jobs/builder.ts.
const ACTION: Record<
  JobAction,
  { title: string; description: string; confirm: string; done: string; method: string; path: string; danger?: boolean }
> = {
  delete: {
    title: "Excluir este rascunho?",
    description: "O rascunho e as etapas dele são apagados de vez. Não dá para desfazer.",
    confirm: "Excluir rascunho",
    done: "Rascunho excluído.",
    method: "DELETE",
    path: "",
    danger: true,
  },
  reopen: {
    title: "Reabrir esta vaga?",
    description:
      "Ela volta a aparecer para os candidatos e a receber candidaturas novas. Quem foi reprovado no encerramento já recebeu o e-mail “Vaga encerrada” e continua reprovado: não é avisado de novo, não volta ao processo e não pode se candidatar de novo a esta vaga.",
    confirm: "Reabrir vaga",
    done: "Vaga reaberta.",
    method: "POST",
    path: "/reopen",
  },
  archive: {
    title: "Arquivar esta vaga?",
    description: "Ela sai desta lista e fica no filtro “Arquivadas”. Candidaturas, avaliações e relatórios continuam guardados.",
    confirm: "Arquivar",
    done: "Vaga arquivada.",
    method: "POST",
    path: "/archive",
  },
  unarchive: {
    title: "Desarquivar esta vaga?",
    description: "Ela volta para a lista de vagas, ainda encerrada.",
    confirm: "Desarquivar",
    done: "Vaga desarquivada.",
    method: "DELETE",
    path: "/archive",
  },
};

export function JobsManagerList() {
  const [items, setItems] = useState<RecruiterJobListItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [view, setView] = useState<"ativas" | "arquivadas">("ativas");
  const [pending, setPending] = useState<{ action: JobAction; job: RecruiterJobListItem } | null>(null);
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState<{ tone: "success" | "danger"; text: string } | null>(null);

  // Troca rápida de filtro: só a resposta do último pedido vale.
  const requestId = useRef(0);

  const load = useCallback(async () => {
    const id = ++requestId.current;
    setFailed(false);
    setItems(null);
    // Resposta de erro não traz `items`: sem esta guarda, `items.length` derruba a página.
    const result = await apiFetch<{ items: RecruiterJobListItem[] }>(`/api/recruiter/jobs${view === "arquivadas" ? "?arquivadas=1" : ""}`);
    if (id !== requestId.current) return;
    if (result.ok && Array.isArray(result.data?.items)) setItems(result.data.items);
    else setFailed(true);
  }, [view]);

  useEffect(() => {
    load();
  }, [load]);

  async function runPending() {
    if (!pending || running) return;
    const { action, job } = pending;
    setRunning(true);
    const result = await apiFetch(`/api/recruiter/jobs/${job.id}${ACTION[action].path}`, { method: ACTION[action].method });
    setRunning(false);
    setPending(null);
    if (result.ok) {
      setMessage({ tone: "success", text: ACTION[action].done });
      load();
    } else if (result.status !== 401) {
      setMessage({
        tone: "danger",
        text: result.networkError ? NETWORK_ERROR_MESSAGE : (result.error?.message ?? "Não foi possível concluir. Tente de novo."),
      });
    }
  }

  return (
    <>
      <ViewSwitcher />
      <PageHeader
        title="Minhas vagas"
        subtitle={items ? `${items.length} ${items.length === 1 ? "vaga" : "vagas"}` : undefined}
        actions={<ButtonLink href="/recrutamento/vagas/nova">Criar vaga</ButtonLink>}
      />

      <div role="group" aria-label="Filtro de vagas" className="mb-4 flex flex-wrap gap-2">
        {(["ativas", "arquivadas"] as const).map((id) => (
          <Button
            key={id}
            size="sm"
            variant={view === id ? "secondary" : "ghost"}
            aria-pressed={view === id}
            onClick={() => {
              setView(id);
              setMessage(null);
            }}
          >
            {id === "ativas" ? "Ativas" : "Arquivadas"}
          </Button>
        ))}
      </div>
      <div className="space-y-4">
        {message && <Notice tone={message.tone}>{message.text}</Notice>}
        {failed && (
          <ErrorState
            title="Não conseguimos carregar suas vagas."
            onRetry={load}
            action={<ButtonLink href="/recrutamento" variant="ghost">Voltar ao painel</ButtonLink>}
          />
        )}
        {!failed && items === null && <CardListSkeleton label="Carregando vagas…" />}
        {items !== null && items.length === 0 && view === "arquivadas" && (
          <EmptyState title="Nenhuma vaga arquivada." description="Vagas encerradas que você arquivar aparecem aqui." />
        )}
        {items !== null && items.length === 0 && view === "ativas" && (
          <EmptyState
            title="Nenhuma vaga ainda."
            description="Crie a primeira para começar."
            action={<ButtonLink href="/recrutamento/vagas/nova">Criar a primeira vaga</ButtonLink>}
          />
        )}

        {items && items.length > 0 && (
          <ul className="space-y-3">
            {items.map((job) => (
              <Card as="li" key={job.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="min-w-0 text-h3">
                      <Link
                        href={`/recrutamento/vagas/${job.id}`}
                        className={cn("inline-flex min-h-6 items-center break-words rounded-sm text-fg hover:underline", focusRing)}
                      >
                        {job.title}
                      </Link>
                    </h2>
                    <Badge variant={JOB_STATUS_BADGE[job.status]}>{JOB_STATUS_LABEL[job.status]}</Badge>
                  </div>
                  <p className="text-body text-fg-muted">
                    {job.candidateCount} {job.candidateCount === 1 ? "candidatura" : "candidaturas"} · criada em{" "}
                    {new Date(job.createdAt).toLocaleDateString("pt-BR")}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <ButtonLink href={`/recrutamento/vagas/${job.id}`} variant="secondary" size="sm">
                    {job.status === "DRAFT" ? "Editar e publicar" : "Ver vaga"}
                  </ButtonLink>
                  {job.status !== "DRAFT" && (
                    <ButtonLink href={`/recrutamento/vagas/${job.id}/candidaturas`} size="sm">
                      Ver candidaturas
                    </ButtonLink>
                  )}
                  {job.status === "DRAFT" && job.candidateCount === 0 && (
                    <Button variant="danger" size="sm" onClick={() => setPending({ action: "delete", job })}>
                      Excluir rascunho
                    </Button>
                  )}
                  {job.status === "CLOSED" && !job.archived && (
                    <>
                      <Button variant="secondary" size="sm" onClick={() => setPending({ action: "reopen", job })}>
                        Reabrir
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setPending({ action: "archive", job })}>
                        Arquivar
                      </Button>
                    </>
                  )}
                  {job.archived && (
                    <Button variant="secondary" size="sm" onClick={() => setPending({ action: "unarchive", job })}>
                      Desarquivar
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </ul>
        )}
      </div>

      <ConfirmDialog
        open={pending !== null}
        title={pending ? ACTION[pending.action].title : ""}
        description={pending ? `“${pending.job.title}”. ${ACTION[pending.action].description}` : undefined}
        confirmLabel={pending ? ACTION[pending.action].confirm : ""}
        tone={pending && ACTION[pending.action].danger ? "danger" : "primary"}
        loading={running}
        onCancel={() => setPending(null)}
        onConfirm={runPending}
      />
    </>
  );
}
