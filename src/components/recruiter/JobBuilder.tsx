"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { STAGE_TYPES, STAGE_LABEL, MIN_POSITIONS, MAX_POSITIONS, positionsOf } from "@/lib/processStages";
import { stageAdvancedMoment } from "@/lib/emailMoments";
import { EmailMomentEditor, type EmailMomentValue, type EmailTemplateOption } from "./EmailMomentEditor";
import {
  DEFAULT_TIME_LIMIT_MINUTES,
  DIFFICULTY_LABEL,
  LANGUAGE_LABEL,
  MAX_TEST_RUNS,
  MAX_TIME_LIMIT_MINUTES,
  MIN_TIME_LIMIT_MINUTES,
  casesLabel,
  isCodeTestConfigComplete,
  type CodeTestStageConfig,
} from "@/lib/codeTest";
import { apiFetch, jsonInit, NETWORK_ERROR_MESSAGE, type ApiResult } from "@/lib/api-client";
import { JOB_STATUS_BADGE, JOB_STATUS_LABEL } from "@/lib/labels";
import { PageHeader } from "@/components/layout/PageHeader";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  Badge,
  Breadcrumb,
  Button,
  ButtonLink,
  Card,
  CardBody,
  CardHeader,
  ErrorState,
  Field,
  Input,
  Notice,
  Select,
  Skeleton,
  Textarea,
} from "@/components/ui";

interface JobFields {
  title: string;
  description: string;
  company: string;
  location: string;
  workMode: "REMOTE" | "HYBRID" | "ONSITE";
  seniority: "INTERN" | "JUNIOR" | "MID" | "SENIOR";
  technologies: string[];
  minimumRequirements: string;
}

type StageType = (typeof STAGE_TYPES)[number];

interface StageItem {
  id?: string;
  type: StageType;
  config?: Record<string, unknown>;
  emailMode?: EmailMomentValue["emailMode"];
  emailTemplateId?: string | null;
  emailSubject?: string | null;
  emailBody?: string | null;
}

// Momentos "reprovado"/"aprovado" da vaga — mesmo formato de uma etapa, com outro prefixo
// (ver RecruiterJobView em server/jobs/builder.ts).
interface JobDecisionEmails {
  rejectedEmailMode: EmailMomentValue["emailMode"];
  rejectedEmailTemplateId: string | null;
  rejectedEmailSubject: string | null;
  rejectedEmailBody: string | null;
  approvedEmailMode: EmailMomentValue["emailMode"];
  approvedEmailTemplateId: string | null;
  approvedEmailSubject: string | null;
  approvedEmailBody: string | null;
}

interface JobBuilderView extends JobFields, JobDecisionEmails {
  id: string;
  status: "DRAFT" | "PUBLISHED" | "CLOSED";
  stages: StageItem[];
}

const EMPTY_FIELDS: JobFields = {
  title: "",
  description: "",
  company: "",
  location: "",
  workMode: "REMOTE",
  seniority: "JUNIOR",
  technologies: [],
  minimumRequirements: "",
};

// INCOMPLETE_JOB devolve `missing` com estes nomes (src/server/jobs/builder.ts).
const MISSING_LABEL: Record<string, string> = {
  technologies: "ao menos uma tecnologia",
  minimumRequirements: "os requisitos mínimos",
  stages: "ao menos uma etapa no pipeline",
  codeTest: "o desafio, as linguagens e o tempo da etapa de teste de código",
};

interface ChallengeOption {
  id: string;
  title: string;
  difficulty: string;
  languages: string[];
  visibleCases: Array<{ index: number }>;
  hiddenCaseCount: number;
}

const FIELD_ORDER = ["title", "description", "company", "location", "technologies", "minimumRequirements"] as const;
type FieldKey = (typeof FIELD_ORDER)[number];

/** Leva o foco ao primeiro campo com erro, na ordem em que aparecem na tela. */
function focusFirstError(errors: Partial<Record<FieldKey, string>>) {
  const first = FIELD_ORDER.find((key) => errors[key]);
  if (first) requestAnimationFrame(() => document.getElementById(first)?.focus());
}

type Banner = { tone: "success" | "danger" | "warning" | "info"; title?: string; text: string } | null;

/** Criação (sem jobId) e edição (com jobId) da vaga + pipeline — RF04. */
export function JobBuilder({ jobId }: { jobId?: string }) {
  const router = useRouter();
  const [fields, setFields] = useState<JobFields>(EMPTY_FIELDS);
  const [technologiesText, setTechnologiesText] = useState("");
  const [status, setStatus] = useState<"DRAFT" | "PUBLISHED" | "CLOSED">("DRAFT");
  const [stages, setStages] = useState<StageItem[]>([]);
  const [newStageType, setNewStageType] = useState<StageType>("RESUME_ANALYSIS");
  const [loadState, setLoadState] = useState<"loading" | "ready" | "failed" | "notFound">(jobId ? "loading" : "ready");
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [savingStages, setSavingStages] = useState(false);
  const [message, setMessage] = useState<Banner>(null);
  const [missingFields, setMissingFields] = useState<string[]>([]);
  // Erro de validação sob o campo (a faixa do topo fica só para erro do servidor).
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [confirmPublish, setConfirmPublish] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  const [closing, setClosing] = useState(false);
  const [catalog, setCatalog] = useState<ChallengeOption[] | null>(null);
  const [templates, setTemplates] = useState<EmailTemplateOption[] | null>(null);
  const [decisionEmails, setDecisionEmails] = useState<JobDecisionEmails | null>(null);
  const [savingJobEmail, setSavingJobEmail] = useState(false);

  // Alterações de campo ainda não salvas (spec 004 US4.7). O pipeline é salvo a cada ação,
  // então só os campos do formulário contam.
  const [dirty, setDirty] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const dirtyRef = useRef(false);
  dirtyRef.current = dirty;

  const applyView = useCallback((job: JobBuilderView) => {
    setFields(job);
    setTechnologiesText(job.technologies.join(", "));
    setStatus(job.status);
    setStages(job.stages);
    setDecisionEmails({
      rejectedEmailMode: job.rejectedEmailMode,
      rejectedEmailTemplateId: job.rejectedEmailTemplateId,
      rejectedEmailSubject: job.rejectedEmailSubject,
      rejectedEmailBody: job.rejectedEmailBody,
      approvedEmailMode: job.approvedEmailMode,
      approvedEmailTemplateId: job.approvedEmailTemplateId,
      approvedEmailSubject: job.approvedEmailSubject,
      approvedEmailBody: job.approvedEmailBody,
    });
  }, []);

  const load = useCallback(async () => {
    if (!jobId) return;
    setLoadState("loading");
    const result = await apiFetch<JobBuilderView>(`/api/recruiter/jobs/${jobId}`);
    if (result.ok) {
      applyView(result.data);
      setDirty(false);
      setLoadState("ready");
    } else {
      setLoadState(result.status === 404 ? "notFound" : "failed");
    }
  }, [jobId, applyView]);

  useEffect(() => {
    load();
  }, [load]);

  // Saída com alterações não salvas: aviso nativo ao fechar/recarregar a aba e confirmação
  // própria ao clicar em qualquer link interno (US4.7, FR-105 "descartar rascunho").
  useEffect(() => {
    function onBeforeUnload(e: BeforeUnloadEvent) {
      if (!dirtyRef.current) return;
      e.preventDefault();
      e.returnValue = "";
    }
    function onClickCapture(e: MouseEvent) {
      if (!dirtyRef.current || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = (e.target as HTMLElement | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname.startsWith("/api/")) return;
      e.preventDefault();
      e.stopPropagation();
      setPendingHref(url.pathname + url.search + url.hash);
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onClickCapture, true);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onClickCapture, true);
    };
  }, []);

  // Catálogo de desafios só é buscado quando o pipeline tem teste de código (spec 005 US1).
  const hasFinalOffer = stages.some((stage) => stage.type === "FINAL_OFFER");
  const hasCodeTest = stages.some((stage) => stage.type === "CODE_TEST");
  useEffect(() => {
    if (!hasCodeTest || catalog !== null) return;
    apiFetch<{ items: ChallengeOption[] }>("/api/recruiter/challenges").then((result) => {
      setCatalog(result.ok && Array.isArray(result.data?.items) ? result.data.items : []);
    });
  }, [hasCodeTest, catalog]);

  // Biblioteca de modelos (spec 008) — para o seletor "Modelo da biblioteca" de cada momento.
  useEffect(() => {
    if (!jobId || templates !== null) return;
    apiFetch<{ items: EmailTemplateOption[] }>("/api/recruiter/email-templates").then((result) => {
      setTemplates(result.ok && Array.isArray(result.data?.items) ? result.data.items : []);
    });
  }, [jobId, templates]);

  const locked = status !== "DRAFT";

  function updateField<K extends keyof JobFields>(key: K, value: JobFields[K]) {
    setFields((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => (key in prev ? { ...prev, [key]: undefined } : prev));
    setDirty(true);
  }

  /** Traduz os códigos de vaga em próximo passo (spec 004 US4.3–US4.5, FR-103). */
  async function handleFailure(result: Extract<ApiResult<unknown>, { ok: false }>, fallback: string) {
    if (result.status === 401) return;
    if (result.networkError) {
      setMessage({ tone: "danger", text: NETWORK_ERROR_MESSAGE });
      return;
    }
    const code = result.error?.code;
    if (code === "JOB_LOCKED") {
      await load();
      setMessage({
        tone: "warning",
        title: "Pipeline travado",
        text: "Esta vaga já foi publicada: tecnologias, requisitos mínimos e etapas não mudam mais. Título, descrição, empresa, localização, modalidade e senioridade continuam editáveis.",
      });
      return;
    }
    if (code === "JOB_CLOSED") {
      await load();
      setMessage({ tone: "info", text: "Esta vaga já está encerrada. A tela foi atualizada com o estado atual." });
      return;
    }
    if (code === "ALREADY_PUBLISHED") {
      await load();
      setMessage({ tone: "info", text: "Esta vaga já estava publicada. A tela foi atualizada com o estado atual." });
      return;
    }
    setMessage({ tone: "danger", text: result.error?.message ?? fallback });
  }

  async function handleSave(e?: React.FormEvent) {
    e?.preventDefault();
    if (saving) return;
    setMessage(null);
    setMissingFields([]);

    // Mesmas regras do servidor (createJobSchema): erro sob o campo, sem ir à rede.
    const errors: Partial<Record<FieldKey, string>> = {};
    if (!fields.title.trim()) errors.title = "Informe o título da vaga.";
    if (!fields.description.trim()) errors.description = "Informe a descrição da vaga.";
    if (!fields.company.trim()) errors.company = "Informe a empresa.";
    if (!fields.location.trim()) errors.location = "Informe a localização.";
    if (!locked && !fields.minimumRequirements.trim()) errors.minimumRequirements = "Informe os requisitos mínimos.";
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      focusFirstError(errors);
      return;
    }
    setSaving(true);

    const technologies = technologiesText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const payload = { ...fields, technologies };

    if (!jobId) {
      const result = await apiFetch<JobBuilderView>("/api/recruiter/jobs", jsonInit("POST", payload));
      setSaving(false);
      if (result.ok) {
        setDirty(false);
        dirtyRef.current = false;
        router.push(`/recrutamento/vagas/${result.data.id}`);
        return;
      }
      await handleFailure(result, "Não foi possível criar a vaga.");
      return;
    }

    // Vaga publicada: os campos travados não vão no PATCH (o servidor recusaria com JOB_LOCKED).
    const patch = locked ? { ...payload, technologies: undefined, minimumRequirements: undefined } : payload;
    const result = await apiFetch<JobBuilderView>(`/api/recruiter/jobs/${jobId}`, jsonInit("PATCH", patch));
    setSaving(false);
    if (result.ok) {
      setDirty(false);
      setMessage({ tone: "success", text: "Alterações salvas." });
    } else {
      await handleFailure(result, "Não foi possível salvar.");
    }
  }

  // `PUT /stages` substitui o pipeline inteiro: dois envios sobrepostos (cliques rápidos em
  // "Adicionar etapa") se atropelam no banco e uma etapa some sem aviso. Serializa com um
  // flag e reconcilia o estado com a resposta do servidor em vez de confiar no otimista.
  async function handleSaveStages(nextStages: StageItem[]) {
    if (!jobId || savingStages) return;
    setSavingStages(true);
    setMessage(null);
    const previousStages = stages;
    setStages(nextStages);

    const result = await apiFetch<{ stages: StageItem[] }>(`/api/recruiter/jobs/${jobId}/stages`, jsonInit("PUT", { stages: nextStages }));
    setSavingStages(false);

    if (result.ok) {
      setStages(result.data.stages);
      setMissingFields((prev) => prev.filter((f) => f !== "stages"));
      return;
    }
    setStages(previousStages);
    await handleFailure(result, "Não foi possível salvar as etapas.");
  }

  function addStage() {
    if (newStageType === "FINAL_OFFER" && hasFinalOffer) return;
    handleSaveStages([...stages, { type: newStageType }]);
  }

  function updateStageConfig(index: number, config: CodeTestStageConfig | { positions: number }) {
    handleSaveStages(stages.map((stage, i) => (i === index ? { ...stage, config: config as Record<string, unknown> } : stage)));
  }

  // Modo/modelo/texto não trava com a vaga publicada: vai por PATCH, fora do PUT do pipeline.
  async function saveStageEmail(stageId: string, email: EmailMomentValue) {
    if (!jobId || savingStages) return;
    setSavingStages(true);
    setMessage(null);
    const result = await apiFetch<{ stages: StageItem[] }>(`/api/recruiter/jobs/${jobId}/stages`, jsonInit("PATCH", { stageId, ...email }));
    setSavingStages(false);
    if (result.ok) {
      setStages(result.data.stages);
      setMessage({ tone: "success", text: "E-mail da etapa salvo." });
      return;
    }
    await handleFailure(result, "Não foi possível salvar o e-mail.");
  }

  // "Reprovado"/"aprovado" são da vaga, não de uma etapa — vai pelo PATCH geral da vaga.
  async function saveJobEmail(prefix: "rejected" | "approved", email: EmailMomentValue) {
    if (!jobId || savingJobEmail) return;
    setSavingJobEmail(true);
    setMessage(null);
    const payload = {
      [`${prefix}EmailMode`]: email.emailMode,
      [`${prefix}EmailTemplateId`]: email.emailTemplateId,
      [`${prefix}EmailSubject`]: email.emailSubject,
      [`${prefix}EmailBody`]: email.emailBody,
    };
    const result = await apiFetch<JobBuilderView>(`/api/recruiter/jobs/${jobId}`, jsonInit("PATCH", payload));
    setSavingJobEmail(false);
    if (result.ok) {
      // Só os campos de e-mail: `fields`/`technologiesText` não mudam, para não descartar
      // uma edição ainda não salva dos dados da vaga (US4.7).
      setDecisionEmails({
        rejectedEmailMode: result.data.rejectedEmailMode,
        rejectedEmailTemplateId: result.data.rejectedEmailTemplateId,
        rejectedEmailSubject: result.data.rejectedEmailSubject,
        rejectedEmailBody: result.data.rejectedEmailBody,
        approvedEmailMode: result.data.approvedEmailMode,
        approvedEmailTemplateId: result.data.approvedEmailTemplateId,
        approvedEmailSubject: result.data.approvedEmailSubject,
        approvedEmailBody: result.data.approvedEmailBody,
      });
      setMessage({ tone: "success", text: "E-mail salvo." });
      return;
    }
    await handleFailure(result, "Não foi possível salvar o e-mail.");
  }

  function removeStage(index: number) {
    handleSaveStages(stages.filter((_, i) => i !== index));
  }

  function moveStage(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= stages.length) return;
    const next = [...stages];
    [next[index], next[target]] = [next[target] as StageItem, next[index] as StageItem];
    handleSaveStages(next);
  }

  async function handlePublish() {
    if (!jobId || publishing) return;
    setPublishing(true);
    setMessage(null);
    setMissingFields([]);
    setFieldErrors({});

    // A rota de publicação devolve só { id, status, publishedAt }: o resto do estado fica.
    const result = await apiFetch<{ status: JobBuilderView["status"] }>(`/api/recruiter/jobs/${jobId}/publish`, { method: "POST" });
    setPublishing(false);
    setConfirmPublish(false);

    if (result.ok) {
      setStatus(result.data.status ?? "PUBLISHED");
      setMessage({ tone: "success", text: "Vaga publicada." });
      return;
    }
    if (result.error?.code === "INCOMPLETE_JOB") {
      // US4.3: aponta exatamente o que falta e mantém o rascunho intacto.
      const missing = Array.isArray(result.error.missing) ? (result.error.missing as string[]) : [];
      const errors: Partial<Record<FieldKey, string>> = {};
      if (missing.includes("technologies")) errors.technologies = "Informe ao menos uma tecnologia.";
      if (missing.includes("minimumRequirements")) errors.minimumRequirements = "Informe os requisitos mínimos.";
      setFieldErrors(errors);
      focusFirstError(errors);
      // Campos já têm erro embaixo; a faixa só aponta o que não tem campo (etapas, desafio).
      const others = missing.filter((m) => m !== "technologies" && m !== "minimumRequirements");
      setMissingFields(others);
      if (others.length > 0 || missing.length === 0) {
        const parts = others.map((m) => MISSING_LABEL[m] ?? m);
        setMessage({
          tone: "danger",
          title: "Faltam dados para publicar",
          text: parts.length > 0 ? `Informe ${parts.join(", ")}. O rascunho foi mantido.` : (result.error.message ?? "Preencha os dados mínimos."),
        });
      }
      return;
    }
    await handleFailure(result, "Não foi possível publicar.");
  }

  async function handleClose() {
    if (!jobId || closing) return;
    setClosing(true);
    setMessage(null);
    const result = await apiFetch<{ status: JobBuilderView["status"] }>(`/api/recruiter/jobs/${jobId}/close`, { method: "POST" });
    setClosing(false);
    setConfirmClose(false);
    if (result.ok) {
      setStatus(result.data.status ?? "CLOSED");
      setMessage({ tone: "success", text: "Vaga encerrada." });
      return;
    }
    await handleFailure(result, "Não foi possível encerrar a vaga.");
  }

  const breadcrumb = (
    <Breadcrumb
      items={[
        { label: "Painel", href: "/recrutamento" },
        { label: "Minhas vagas", href: "/recrutamento/vagas" },
        { label: jobId ? fields.title || "Vaga" : "Nova vaga" },
      ]}
    />
  );

  if (loadState === "loading") {
    return (
      <div role="status" aria-live="polite" className="space-y-4">
        <span className="sr-only">Carregando vaga…</span>
        <Skeleton className="h-9 w-1/2" />
        <Skeleton className="h-96 w-full rounded-card" />
      </div>
    );
  }
  if (loadState === "notFound") {
    return (
      <ErrorState
        title="Vaga não encontrada."
        action={
          <ButtonLink href="/recrutamento/vagas" variant="secondary">
            Voltar às vagas
          </ButtonLink>
        }
      />
    );
  }
  if (loadState === "failed") {
    return <ErrorState title="Não conseguimos abrir esta vaga agora." onRetry={load} action={<ButtonLink href="/recrutamento/vagas" variant="ghost">Voltar para Minhas vagas</ButtonLink>} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb={breadcrumb}
        title={jobId ? "Editar vaga" : "Criar vaga"}
        subtitle={jobId ? <Badge variant={JOB_STATUS_BADGE[status]}>{JOB_STATUS_LABEL[status]}</Badge> : "Salve o rascunho para montar o pipeline de seleção."}
        actions={
          locked ? (
            <ButtonLink href={`/recrutamento/vagas/${jobId}/candidaturas`} variant="secondary">
              Ver candidatos
            </ButtonLink>
          ) : undefined
        }
      />

      {locked && (
        <Notice tone="info">
          {status === "CLOSED"
            ? "Vaga encerrada: não recebe novas candidaturas, e tecnologias, requisitos mínimos e etapas do pipeline ficam travados."
            : "Vaga publicada: tecnologias, requisitos mínimos e etapas do pipeline ficam travados para preservar o processo que os candidatos já veem. O e-mail das entrevistas continua editável."}
        </Notice>
      )}

      {message && (
        <Notice tone={message.tone} title={message.title}>
          {message.text}
        </Notice>
      )}

      <Card as="section" aria-labelledby="dados-vaga">
        <CardHeader titleId="dados-vaga" title="Dados da vaga" />
        <CardBody>
          <form onSubmit={handleSave} className="space-y-4">
            <Field id="title" label="Título" error={fieldErrors.title}>
              <Input value={fields.title} onChange={(e) => updateField("title", e.target.value)} />
            </Field>
            <Field id="description" label="Descrição" error={fieldErrors.description}>
              <Textarea value={fields.description} onChange={(e) => updateField("description", e.target.value)} rows={4} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="company" label="Empresa" error={fieldErrors.company}>
                <Input value={fields.company} onChange={(e) => updateField("company", e.target.value)} />
              </Field>
              <Field id="location" label="Localização" error={fieldErrors.location}>
                <Input value={fields.location} onChange={(e) => updateField("location", e.target.value)} />
              </Field>
              <Field id="workMode" label="Modalidade">
                <Select value={fields.workMode} onChange={(e) => updateField("workMode", e.target.value as JobFields["workMode"])}>
                  <option value="REMOTE">Remoto</option>
                  <option value="HYBRID">Híbrido</option>
                  <option value="ONSITE">Presencial</option>
                </Select>
              </Field>
              <Field id="seniority" label="Senioridade">
                <Select value={fields.seniority} onChange={(e) => updateField("seniority", e.target.value as JobFields["seniority"])}>
                  <option value="INTERN">Estágio</option>
                  <option value="JUNIOR">Júnior</option>
                  <option value="MID">Pleno</option>
                  <option value="SENIOR">Sênior</option>
                </Select>
              </Field>
            </div>
            <Field
              id="technologies"
              label="Tecnologias exigidas (separadas por vírgula)"
              hint={locked ? "Travado após a publicação." : undefined}
              error={fieldErrors.technologies}
            >
              <Input
                disabled={locked}
                value={technologiesText}
                onChange={(e) => {
                  setTechnologiesText(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, technologies: undefined }));
                  setDirty(true);
                }}
                placeholder="React, Node, PostgreSQL"
              />
            </Field>
            <Field
              id="minimumRequirements"
              label="Requisitos mínimos"
              hint={locked ? "Travado após a publicação." : undefined}
              error={fieldErrors.minimumRequirements}
            >
              <Textarea disabled={locked} value={fields.minimumRequirements} onChange={(e) => updateField("minimumRequirements", e.target.value)} rows={3} />
            </Field>

            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" loading={saving}>
                {saving ? "Salvando…" : jobId ? "Salvar alterações" : "Salvar rascunho"}
              </Button>
              {dirty && <span className="text-body text-fg-muted">Alterações não salvas.</span>}
            </div>
          </form>
        </CardBody>
      </Card>

      {jobId && (
        <Card as="section" aria-labelledby="pipeline">
          <CardHeader
            titleId="pipeline"
            title="Pipeline de seleção"
            description={locked ? "Ordem definida na publicação." : "A ordem exibida é a ordem que o candidato vai percorrer."}
          />
          <CardBody className="space-y-4">
            {stages.length === 0 ? (
              <p className="text-body text-fg-muted">Nenhuma etapa ainda. Adicione ao menos uma para publicar.</p>
            ) : (
              <ol className="space-y-2" aria-busy={savingStages || undefined}>
                {stages.map((stage, index) => {
                  const label = STAGE_LABEL[stage.type];
                  return (
                    <li key={`${stage.type}-${index}`} className="rounded-card border border-line bg-surface px-4 py-3">
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex min-w-0 items-center gap-3">
                          <span
                            aria-hidden="true"
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-action text-label text-on-color"
                          >
                            {index + 1}
                          </span>
                          <span className="min-w-0 break-words text-body font-medium text-fg">{label}</span>
                        </span>
                        {!locked && (
                          <div className="flex shrink-0 gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => moveStage(index, -1)}
                              disabled={index === 0 || savingStages}
                              aria-label={`Mover ${label} para cima`}
                            >
                              ↑
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => moveStage(index, 1)}
                              disabled={index === stages.length - 1 || savingStages}
                              aria-label={`Mover ${label} para baixo`}
                            >
                              ↓
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeStage(index)}
                              disabled={savingStages}
                              className="text-danger"
                              aria-label={`Remover ${label}`}
                            >
                              Remover
                            </Button>
                          </div>
                        )}
                      </div>
                      {stage.type === "CODE_TEST" && (
                        <CodeTestConfigPanel
                          stageIndex={index}
                          config={(stage.config ?? {}) as CodeTestStageConfig}
                          catalog={catalog}
                          locked={locked}
                          saving={savingStages}
                          highlight={missingFields.includes("codeTest")}
                          onSave={(config) => updateStageConfig(index, config)}
                        />
                      )}
                      {/* A 1ª etapa é onde a candidatura entra: o candidato nunca "avança" para ela,
                          então o e-mail que vale ali é o "Candidatura recebida" da biblioteca. */}
                      {stage.id && index === 0 && (
                        <p className="mt-3 rounded-card border border-line bg-page p-3 text-label text-fg-muted">
                          Na 1ª etapa o candidato recebe o e-mail “Candidatura recebida”, que você edita em{" "}
                          <Link href="/recrutamento/modelos-de-email" className="font-medium text-link underline underline-offset-2">
                            Modelos de e-mail
                          </Link>
                          .
                        </p>
                      )}
                      {stage.id && index > 0 && (
                        <EmailMomentEditor
                          id={`email-etapa-${index}`}
                          moment={stageAdvancedMoment(stage.type)}
                          stageLabel={label ?? stage.type}
                          jobTitle={fields.title}
                          company={fields.company}
                          templates={templates}
                          value={{
                            emailMode: stage.emailMode ?? "DEFAULT",
                            emailTemplateId: stage.emailTemplateId ?? null,
                            emailSubject: stage.emailSubject ?? null,
                            emailBody: stage.emailBody ?? null,
                          }}
                          saving={savingStages}
                          onSave={(email) => saveStageEmail(stage.id!, email)}
                        />
                      )}
                      {stage.type === "FINAL_OFFER" && (
                        <FinalOfferPanel
                          stageIndex={index}
                          positions={positionsOf(stage.config)}
                          locked={locked}
                          saving={savingStages}
                          onSave={(positions) => updateStageConfig(index, { positions })}
                        />
                      )}
                    </li>
                  );
                })}
              </ol>
            )}
            {missingFields.includes("stages") && (
              <p role="alert" className="text-body text-danger">
                Adicione ao menos uma etapa antes de publicar.
              </p>
            )}

            {!locked && (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <Field id="novo-tipo-etapa" label="Tipo de etapa" className="sm:w-72">
                  <Select value={newStageType} onChange={(e) => setNewStageType(e.target.value as StageType)}>
                    {STAGE_TYPES.map((type) => (
                      <option key={type} value={type} disabled={type === "FINAL_OFFER" && hasFinalOffer}>
                        {STAGE_LABEL[type]}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Button variant="secondary" onClick={addStage} loading={savingStages}>
                  Adicionar etapa
                </Button>
              </div>
            )}
          </CardBody>
        </Card>
      )}

      {jobId && decisionEmails && (
        <Card as="section" aria-labelledby="emails-decisao">
          <CardHeader
            titleId="emails-decisao"
            title="E-mails de reprovação e aprovação"
            description="Enviados quando o recrutador reprova ou aprova a candidatura — editáveis mesmo com a vaga publicada."
          />
          <CardBody className="space-y-4">
            <EmailMomentEditor
              id="email-reprovado"
              moment="REJECTED"
              stageLabel="Reprovado"
              jobTitle={fields.title}
              company={fields.company}
              templates={templates}
              value={{
                emailMode: decisionEmails.rejectedEmailMode,
                emailTemplateId: decisionEmails.rejectedEmailTemplateId,
                emailSubject: decisionEmails.rejectedEmailSubject,
                emailBody: decisionEmails.rejectedEmailBody,
              }}
              saving={savingJobEmail}
              onSave={(email) => saveJobEmail("rejected", email)}
            />
            <EmailMomentEditor
              id="email-aprovado"
              moment="APPROVED"
              stageLabel="Aprovado"
              jobTitle={fields.title}
              company={fields.company}
              templates={templates}
              value={{
                emailMode: decisionEmails.approvedEmailMode,
                emailTemplateId: decisionEmails.approvedEmailTemplateId,
                emailSubject: decisionEmails.approvedEmailSubject,
                emailBody: decisionEmails.approvedEmailBody,
              }}
              saving={savingJobEmail}
              onSave={(email) => saveJobEmail("approved", email)}
            />
          </CardBody>
        </Card>
      )}

      {jobId && !locked && (
        <div className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <p className="text-body text-fg-muted">Ao publicar, a vaga aparece para os candidatos e o pipeline fica travado.</p>
          <Button onClick={() => setConfirmPublish(true)} disabled={publishing || savingStages || dirty}>
            Publicar Vaga
          </Button>
        </div>
      )}
      {jobId && !locked && dirty && (
        <p className="text-body text-fg-muted">Salve as alterações antes de publicar.</p>
      )}

      {status === "PUBLISHED" && (
        <div className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <p className="text-body text-fg-muted">Ao encerrar, a vaga deixa de aceitar candidaturas e quem está em andamento é reprovado.</p>
          <Button variant="secondary" onClick={() => setConfirmClose(true)} disabled={closing}>
            Encerrar vaga
          </Button>
        </div>
      )}

      <ConfirmDialog
        open={confirmClose}
        title="Encerrar esta vaga?"
        description="Ela deixa de aparecer para os candidatos e não recebe novas candidaturas. Todos os candidatos ainda em andamento serão reprovados e recebem o e-mail “Vaga encerrada”. Dá para reabrir depois em Minhas vagas, mas quem for reprovado agora continua reprovado."
        confirmLabel="Confirmar encerramento"
        loading={closing}
        onCancel={() => setConfirmClose(false)}
        onConfirm={handleClose}
      />

      <ConfirmDialog
        open={confirmPublish}
        title="Publicar esta vaga?"
        description="Ela passa a aparecer para os candidatos. Tecnologias, requisitos mínimos e etapas do pipeline ficam travados depois disso."
        confirmLabel="Confirmar publicação"
        loading={publishing}
        onCancel={() => setConfirmPublish(false)}
        onConfirm={handlePublish}
      />

      <ConfirmDialog
        open={pendingHref !== null}
        title={jobId ? "Descartar alterações?" : "Descartar rascunho?"}
        description={jobId ? "As alterações feitas nos dados da vaga ainda não foram salvas." : "A vaga ainda não foi salva e o que você preencheu será perdido."}
        confirmLabel="Descartar e sair"
        cancelLabel="Continuar editando"
        tone="danger"
        onCancel={() => setPendingHref(null)}
        onConfirm={() => {
          const href = pendingHref;
          setPendingHref(null);
          setDirty(false);
          dirtyRef.current = false;
          if (href) router.push(href);
        }}
      />
    </div>
  );
}

/** Spec 005 US1: desafio, linguagens (subconjunto das do desafio) e tempo da etapa CODE_TEST. */
function CodeTestConfigPanel({
  stageIndex,
  config,
  catalog,
  locked,
  saving,
  highlight,
  onSave,
}: {
  stageIndex: number;
  config: CodeTestStageConfig;
  catalog: ChallengeOption[] | null;
  locked: boolean;
  saving: boolean;
  highlight: boolean;
  onSave: (config: CodeTestStageConfig) => void;
}) {
  const [challengeId, setChallengeId] = useState(config.challengeId ?? "");
  const [languages, setLanguages] = useState<string[]>(config.languages ?? []);
  const [minutes, setMinutes] = useState(String(config.timeLimitMinutes ?? DEFAULT_TIME_LIMIT_MINUTES));

  useEffect(() => {
    setChallengeId(config.challengeId ?? "");
    setLanguages(config.languages ?? []);
    setMinutes(String(config.timeLimitMinutes ?? DEFAULT_TIME_LIMIT_MINUTES));
  }, [config.challengeId, config.languages, config.timeLimitMinutes]);

  const challenge = catalog?.find((c) => c.id === challengeId) ?? null;
  const complete = isCodeTestConfigComplete(config);
  const minutesNumber = Number(minutes);
  const minutesValid = Number.isInteger(minutesNumber) && minutesNumber >= MIN_TIME_LIMIT_MINUTES && minutesNumber <= MAX_TIME_LIMIT_MINUTES;

  if (catalog === null) {
    return <p className="mt-3 text-body text-fg-muted">Carregando catálogo de desafios…</p>;
  }

  if (locked) {
    const saved = catalog.find((c) => c.id === config.challengeId);
    return (
      <p className="mt-3 text-body text-fg-muted">
        {saved
          ? `Desafio: ${saved.title} · ${config.timeLimitMinutes ?? DEFAULT_TIME_LIMIT_MINUTES} min · ${(config.languages ?? []).map((l) => LANGUAGE_LABEL[l] ?? l).join(", ")}`
          : "Teste de código sem desafio configurado."}
      </p>
    );
  }

  if (catalog.length === 0) {
    // US4.3: catálogo vazio vira explicação, não um seletor vazio.
    return (
      <Notice tone="warning" className="mt-3" title="Nenhum desafio no catálogo">
        Peça a um administrador para cadastrar um desafio em Desafios antes de publicar esta vaga.
      </Notice>
    );
  }

  return (
    <div className={`mt-3 space-y-3 rounded-card border p-3 ${highlight && !complete ? "border-danger/50" : "border-line bg-page"}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-label text-fg-muted">Configuração do teste de código</p>
        <Badge variant={complete ? "success" : "warning"}>{complete ? "Configurado" : "Falta configurar"}</Badge>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field id={`desafio-etapa-${stageIndex}`} label="Desafio">
          <Select
            value={challengeId}
            onChange={(e) => {
              const next = catalog.find((c) => c.id === e.target.value);
              setChallengeId(e.target.value);
              setLanguages(next ? next.languages : []);
            }}
          >
            <option value="">Escolha um desafio</option>
            {catalog.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title} ({DIFFICULTY_LABEL[c.difficulty] ?? c.difficulty})
              </option>
            ))}
          </Select>
        </Field>
        <Field
          id={`tempo-etapa-${stageIndex}`}
          label="Tempo limite (minutos)"
          error={minutesValid ? undefined : `Entre ${MIN_TIME_LIMIT_MINUTES} e ${MAX_TIME_LIMIT_MINUTES} minutos.`}
        >
          <Input type="number" min={MIN_TIME_LIMIT_MINUTES} max={MAX_TIME_LIMIT_MINUTES} value={minutes} onChange={(e) => setMinutes(e.target.value)} />
        </Field>
      </div>
      {challenge && (
        <fieldset className="space-y-2">
          <legend className="text-label text-fg-muted">Linguagens permitidas</legend>
          <div className="flex flex-wrap gap-3">
            {challenge.languages.map((language) => (
              <label key={language} className="flex items-center gap-2 text-body text-fg">
                <input
                  type="checkbox"
                  checked={languages.includes(language)}
                  onChange={(e) =>
                    setLanguages((prev) => (e.target.checked ? [...prev, language] : prev.filter((l) => l !== language)))
                  }
                  className="h-4 w-4 accent-action"
                />
                {LANGUAGE_LABEL[language] ?? language}
              </label>
            ))}
          </div>
          <p className="text-label font-normal text-fg-muted">
            {casesLabel(challenge.visibleCases.length, "visible")} e {casesLabel(challenge.hiddenCaseCount, "hidden")} · até {MAX_TEST_RUNS} execuções de teste por candidato.
          </p>
        </fieldset>
      )}
      <Button
        size="sm"
        variant="secondary"
        loading={saving}
        disabled={!challengeId || languages.length === 0 || !minutesValid}
        onClick={() => onSave({ challengeId, languages, timeLimitMinutes: minutesNumber })}
      >
        Salvar configuração do teste
      </Button>
    </div>
  );
}

function FinalOfferPanel({
  stageIndex,
  positions,
  locked,
  saving,
  onSave,
}: {
  stageIndex: number;
  positions: number;
  locked: boolean;
  saving: boolean;
  onSave: (positions: number) => void;
}) {
  const [value, setValue] = useState(String(positions));
  useEffect(() => setValue(String(positions)), [positions]);
  const number = Number(value);
  const valid = Number.isInteger(number) && number >= MIN_POSITIONS && number <= MAX_POSITIONS;

  return (
    <div className="mt-3 flex flex-col gap-3 rounded-card border border-line bg-page p-3 sm:flex-row sm:items-end">
      <Field
        id={`vagas-etapa-${stageIndex}`}
        label="Quantidade de vagas"
        hint="A vaga só é encerrada quando todas forem preenchidas."
        error={valid ? undefined : `Entre ${MIN_POSITIONS} e ${MAX_POSITIONS}.`}
        className="sm:w-72"
      >
        <Input type="number" min={MIN_POSITIONS} max={MAX_POSITIONS} disabled={locked} value={value} onChange={(e) => setValue(e.target.value)} />
      </Field>
      {!locked && (
        <Button size="sm" variant="secondary" loading={saving} disabled={!valid || number === positions} onClick={() => onSave(number)}>
          Salvar quantidade
        </Button>
      )}
    </div>
  );
}

