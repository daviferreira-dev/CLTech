// Relato do testador: excluir rascunho, reabrir vaga encerrada, arquivar vaga e remover
// currículo. As regras estão em src/server/jobs/builder.ts e src/server/candidates/resume.ts.
import { beforeEach, describe, it, expect, vi } from "vitest";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { registerCandidate } from "@/server/auth/register";
import { applyToJob } from "@/server/applications/apply";
import { recordDecision } from "@/server/applications/decision";
import { closeJob, deleteDraftJob, listRecruiterJobs, reopenJob, setJobArchived } from "@/server/jobs/builder";
import { removeCurrentResume } from "@/server/candidates/resume";
import { recomputeJobMatchesForCandidate } from "@/server/matching/recompute";
import { encrypt } from "@/server/crypto";
import { deletePrivateObjects } from "@/server/storage";
import { sendMail } from "@/server/email/mailer";

const deleted = vi.hoisted(() => [] as string[]);
vi.mock("@/server/storage", () => ({
  deletePrivateObjects: vi.fn(async (keys: string[]) => {
    deleted.push(...keys);
  }),
  uploadPrivateObject: vi.fn(),
}));
vi.mock("@/server/email/mailer", () => ({ sendMail: vi.fn(async () => {}) }));

beforeEach(() => {
  deleted.length = 0;
  vi.mocked(sendMail).mockClear();
});

const MEETING = { scheduledAt: new Date(Date.now() + 86_400_000).toISOString(), url: "https://meet.example.com/abc" };
const MISSING_ID = "00000000-0000-0000-0000-000000000000";
const uid = () => `${Date.now()}-${Math.random()}`;
const prismaError = (code: string) => new Prisma.PrismaClientKnownRequestError("teste", { code, clientVersion: "teste" });

async function recruiter() {
  return prisma.user.create({ data: { name: "Recrutador", email: `rec-${uid()}@example.com`, role: "RECRUITER" } });
}

async function job(status: "DRAFT" | "PUBLISHED" | "CLOSED", positions = 1) {
  const r = await recruiter();
  const created = await prisma.job.create({
    data: {
      title: "Vaga",
      description: "Descrição",
      company: "3aq",
      location: "Remoto",
      workMode: "REMOTE",
      seniority: "JUNIOR",
      technologies: ["React"],
      minimumRequirements: "React",
      status,
      publishedAt: status === "DRAFT" ? null : new Date(),
      createdById: r.id,
      stages: { create: [{ type: "TECH_INTERVIEW", order: 0, config: { positions } }] },
    },
  });
  return { job: created, recruiterId: r.id };
}

function resumeData(candidateId: string, isCurrent: boolean) {
  return {
    candidateId,
    storageKey: `resumes/${candidateId}/${uid()}.pdf`,
    originalFilename: "cv.pdf",
    mimeType: "application/pdf",
    sizeBytes: 1024,
    isCurrent,
    extractedText: encrypt("React no currículo."),
    parseStatus: "PARSED" as const,
  };
}

async function candidateWithResume() {
  const user = await registerCandidate({ name: "Candidato", email: `cand-${uid()}@example.com`, password: "senhaSegura123" });
  const candidate = await prisma.candidate.findUniqueOrThrow({ where: { userId: user.id } });
  const resume = await prisma.resume.create({ data: resumeData(candidate.id, true) });
  return { user, candidate, resume };
}

describe("excluir rascunho", () => {
  it("apaga o rascunho e as etapas", async () => {
    const { job: draft } = await job("DRAFT");
    await deleteDraftJob(draft.id);
    expect(await prisma.job.findUnique({ where: { id: draft.id } })).toBeNull();
    expect(await prisma.processStage.count({ where: { jobId: draft.id } })).toBe(0);
  });

  it("id inexistente dá 404", async () => {
    await expect(deleteDraftJob(MISSING_ID)).rejects.toMatchObject({ status: 404 });
  });

  it("recusa vaga publicada ou encerrada", async () => {
    const { job: published } = await job("PUBLISHED");
    await expect(deleteDraftJob(published.id)).rejects.toMatchObject({ code: "NOT_DRAFT" });
    expect(await prisma.job.findUnique({ where: { id: published.id } })).not.toBeNull();
  });

  it("recusa rascunho com candidatura (o cascade apagaria a candidatura)", async () => {
    const { job: draft } = await job("DRAFT");
    const { candidate, resume } = await candidateWithResume();
    const stage = await prisma.processStage.findFirstOrThrow({ where: { jobId: draft.id } });
    await prisma.application.create({
      data: { candidateId: candidate.id, jobId: draft.id, resumeId: resume.id, currentStageId: stage.id },
    });
    await expect(deleteDraftJob(draft.id)).rejects.toMatchObject({ code: "HAS_APPLICATIONS" });
    expect(await prisma.application.count({ where: { jobId: draft.id } })).toBe(1);
  });
});

describe("reabrir vaga encerrada", () => {
  it("volta a publicada e quem foi reprovado no encerramento continua reprovado", async () => {
    const { job: published, recruiterId } = await job("PUBLISHED");
    const { user } = await candidateWithResume();
    const { applicationId } = await applyToJob(user.id, published.id);
    await closeJob(published.id, recruiterId);

    const view = await reopenJob(published.id);
    expect(view.status).toBe("PUBLISHED");
    const application = await prisma.application.findUniqueOrThrow({ where: { id: applicationId } });
    expect(application).toMatchObject({ status: "REJECTED", rejectionReason: "JOB_CLOSED" });
  });

  it("não manda e-mail a ninguém ao reabrir", async () => {
    const { job: published, recruiterId } = await job("PUBLISHED");
    const { user } = await candidateWithResume();
    await applyToJob(user.id, published.id);
    await closeJob(published.id, recruiterId);
    await vi.waitFor(() => expect(sendMail).toHaveBeenCalledTimes(2)); // recebida + vaga encerrada
    vi.mocked(sendMail).mockClear();

    await reopenJob(published.id);
    await new Promise((r) => setTimeout(r, 500));
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("recusa quando todas as posições foram preenchidas pela aprovação final", async () => {
    const { job: published, recruiterId } = await job("PUBLISHED", 1);
    const { user } = await candidateWithResume();
    const { applicationId } = await applyToJob(user.id, published.id);
    await recordDecision(applicationId, recruiterId, "ADVANCE", MEETING);
    expect((await prisma.job.findUniqueOrThrow({ where: { id: published.id } })).status).toBe("CLOSED");

    await expect(reopenJob(published.id)).rejects.toMatchObject({ code: "POSITIONS_FILLED" });
  });

  it("recusa vaga publicada e vaga arquivada", async () => {
    const { job: published } = await job("PUBLISHED");
    await expect(reopenJob(published.id)).rejects.toMatchObject({ code: "NOT_CLOSED" });
    const { job: closed } = await job("CLOSED");
    await setJobArchived(closed.id, true);
    await expect(reopenJob(closed.id)).rejects.toMatchObject({ code: "JOB_ARCHIVED" });
  });
});

describe("arquivar vaga encerrada", () => {
  it("some da lista padrão, aparece no filtro e volta ao desarquivar, sem mexer em updatedAt", async () => {
    const { job: closed } = await job("CLOSED");
    const before = closed.updatedAt;

    await setJobArchived(closed.id, true);
    expect((await listRecruiterJobs()).map((j) => j.id)).not.toContain(closed.id);
    expect((await listRecruiterJobs({ archived: true })).map((j) => j.id)).toContain(closed.id);
    expect((await prisma.job.findUniqueOrThrow({ where: { id: closed.id } })).updatedAt).toEqual(before);

    await setJobArchived(closed.id, false);
    expect((await listRecruiterJobs()).map((j) => j.id)).toContain(closed.id);
  });

  it("id inexistente dá 404", async () => {
    await expect(setJobArchived(MISSING_ID, true)).rejects.toMatchObject({ status: 404 });
  });

  it("recusa vaga que não está encerrada", async () => {
    const { job: published } = await job("PUBLISHED");
    await expect(setJobArchived(published.id, true)).rejects.toMatchObject({ code: "NOT_CLOSED" });
  });
});

describe("remover currículo", () => {
  it("sem candidatura: apaga registro, arquivo e a compatibilidade que vinha só dele", async () => {
    const { job: published } = await job("PUBLISHED");
    const { user, candidate, resume } = await candidateWithResume();
    await recomputeJobMatchesForCandidate(candidate.id);
    expect(await prisma.jobMatch.count({ where: { candidateId: candidate.id, jobId: published.id } })).toBe(1);

    expect(await removeCurrentResume(user.id)).toEqual({ keptForApplications: false, fileDeleted: true });
    expect(await prisma.resume.findUnique({ where: { id: resume.id } })).toBeNull();
    expect(deleted).toEqual([resume.storageKey]);

    await recomputeJobMatchesForCandidate(candidate.id);
    expect(await prisma.jobMatch.count({ where: { candidateId: candidate.id } })).toBe(0);
  });

  it("com candidatura: tira do perfil, mas a candidatura continua com o currículo", async () => {
    const { job: published } = await job("PUBLISHED");
    const { user, resume } = await candidateWithResume();
    const { applicationId } = await applyToJob(user.id, published.id);

    expect(await removeCurrentResume(user.id)).toEqual({ keptForApplications: true, fileDeleted: true });
    const kept = await prisma.resume.findUniqueOrThrow({ where: { id: resume.id } });
    expect(kept.isCurrent).toBe(false);
    expect(deleted).toEqual([]);
    expect((await prisma.application.findUniqueOrThrow({ where: { id: applicationId } })).resumeId).toBe(resume.id);
    await expect(removeCurrentResume(user.id)).rejects.toMatchObject({ status: 404 });
  });

  it("apaga também as versões antigas sem candidatura e mantém a que está em candidatura", async () => {
    const { job: published } = await job("PUBLISHED");
    const { user, candidate, resume: usedOld } = await candidateWithResume();
    await applyToJob(user.id, published.id);
    await prisma.resume.update({ where: { id: usedOld.id }, data: { isCurrent: false } });
    const unusedOld = await prisma.resume.create({ data: resumeData(candidate.id, false) });
    const current = await prisma.resume.create({ data: resumeData(candidate.id, true) });

    expect(await removeCurrentResume(user.id)).toEqual({ keptForApplications: false, fileDeleted: true });
    const left = await prisma.resume.findMany({ where: { candidateId: candidate.id } });
    expect(left.map((r) => r.id)).toEqual([usedOld.id]);
    expect(left[0]!.isCurrent).toBe(false);
    expect([...deleted].sort()).toEqual([unusedOld.storageKey, current.storageKey].sort());
  });

  it("remover duas vezes: a segunda dá 404", async () => {
    const { user } = await candidateWithResume();
    await removeCurrentResume(user.id);
    await expect(removeCurrentResume(user.id)).rejects.toMatchObject({ status: 404 });
  });

  it("falha do Storage: o registro sai e a resposta diz que o arquivo não foi apagado", async () => {
    const { user, resume } = await candidateWithResume();
    vi.mocked(deletePrivateObjects).mockRejectedValueOnce(new Error("Storage não apagou 1 objeto(s): AccessDenied"));

    expect(await removeCurrentResume(user.id)).toEqual({ keptForApplications: false, fileDeleted: false });
    expect(await prisma.resume.findUnique({ where: { id: resume.id } })).toBeNull();
  });

  it("candidatura criada no meio da remoção (P2003): a versão fica, só deixa de ser a vigente", async () => {
    const { user, resume } = await candidateWithResume();
    const spy = vi.spyOn(prisma.resume, "delete").mockRejectedValueOnce(prismaError("P2003"));

    expect(await removeCurrentResume(user.id)).toEqual({ keptForApplications: true, fileDeleted: true });
    spy.mockRestore();
    expect((await prisma.resume.findUniqueOrThrow({ where: { id: resume.id } })).isCurrent).toBe(false);
    expect(deleted).toEqual([]);
  });
});
