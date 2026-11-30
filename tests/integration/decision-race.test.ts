// Duas decisões simultâneas na mesma candidatura (dois recrutadores, clique duplo): só uma
// grava e só um e-mail sai. A outra recebe 409. Uma barreira segura as duas leituras de
// recordDecision até ambas terem lido, então as gravações sempre disputam o mesmo estado.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/errors";
import { registerCandidate } from "@/server/auth/register";
import { applyToJob } from "@/server/applications/apply";
import { recordDecision } from "@/server/applications/decision";
import { sendMail } from "@/server/email/mailer";

vi.mock("@/server/email/mailer", () => ({ sendMail: vi.fn(async () => {}) }));

async function setup() {
  const suffix = `${Date.now()}-${Math.random()}`;
  const recruiter = await prisma.user.create({ data: { name: "Recrutador", email: `rec-${suffix}@example.com`, role: "RECRUITER" } });
  const job = await prisma.job.create({
    data: {
      title: "Vaga Corrida",
      description: "Descrição",
      company: "3aq",
      location: "Remoto",
      workMode: "REMOTE",
      seniority: "JUNIOR",
      technologies: ["React"],
      minimumRequirements: "React",
      status: "PUBLISHED",
      publishedAt: new Date(),
      createdById: recruiter.id,
      stages: { create: [{ type: "RESUME_ANALYSIS", order: 0, config: {} }, { type: "FINAL_OFFER", order: 1, config: {} }] },
    },
  });
  const user = await registerCandidate({ name: "Candidato", email: `cand-${suffix}@example.com`, password: "senhaSegura123" });
  const candidate = await prisma.candidate.findUniqueOrThrow({ where: { userId: user.id } });
  await prisma.resume.create({
    data: { candidateId: candidate.id, storageKey: "k", originalFilename: "cv.pdf", mimeType: "application/pdf", sizeBytes: 1, isCurrent: true },
  });
  const { applicationId } = await applyToJob(user.id, job.id);
  await vi.waitFor(() => expect(sendMail).toHaveBeenCalled()); // "candidatura recebida"
  vi.mocked(sendMail).mockClear();
  return { recruiter, applicationId, jobId: job.id };
}

/** As próximas `n` leituras de application.findUnique só voltam quando todas tiverem lido. */
function holdReads(n: number) {
  const original = prisma.application.findUnique.bind(prisma.application);
  let arrived = 0;
  let release!: () => void;
  const allRead = new Promise<void>((resolve) => (release = resolve));
  const spy = vi.spyOn(prisma.application, "findUnique").mockImplementation((async (args: Parameters<typeof original>[0]) => {
    const row = await original(args);
    if (++arrived >= n) release();
    await allRead;
    return row;
  }) as never);
  // mockRestore devolveria `undefined`: o delegate do Prisma é preguiçoso (propriedade vazia).
  return () => spy.mockImplementation(original as never);
}

let restore: (() => void) | null = null;
beforeEach(() => vi.mocked(sendMail).mockClear());
afterEach(() => {
  restore?.();
  restore = null;
});

async function race(decisions: Array<() => Promise<unknown>>) {
  restore = holdReads(decisions.length);
  return Promise.allSettled(decisions.map((d) => d()));
}

async function expectOneWinner(results: PromiseSettledResult<unknown>[], applicationId: string, loserCodes = ["APPLICATION_CLOSED"]) {
  const rejected = results.filter((r) => r.status === "rejected") as PromiseRejectedResult[];
  expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
  expect(rejected).toHaveLength(1);
  expect(rejected[0]!.reason).toBeInstanceOf(ApiError);
  expect((rejected[0]!.reason as ApiError).status).toBe(409);
  expect(loserCodes).toContain((rejected[0]!.reason as ApiError).code);
  expect(await prisma.applicationStageHistory.count({ where: { applicationId, exitedAt: null } })).toBeLessThanOrEqual(1);
  await vi.waitFor(() => expect(sendMail).toHaveBeenCalled());
  await new Promise((r) => setTimeout(r, 300)); // dá tempo de um segundo e-mail aparecer, se houvesse
  expect(sendMail).toHaveBeenCalledTimes(1);
}

describe("recordDecision — decisões simultâneas", () => {
  it("dois avanços em paralelo: um vence, um e-mail, uma etapa aberta", async () => {
    const { recruiter, applicationId } = await setup();
    const results = await race([
      () => recordDecision(applicationId, recruiter.id, "ADVANCE"),
      () => recordDecision(applicationId, recruiter.id, "ADVANCE"),
    ]);
    await expectOneWinner(results, applicationId);
    const history = await prisma.applicationStageHistory.findMany({ where: { applicationId } });
    expect(history).toHaveLength(2); // etapa 0 fechada + etapa 1 aberta, não duas abertas
  });

  it("avançar e reprovar em paralelo: só uma das decisões grava", async () => {
    const { recruiter, applicationId } = await setup();
    const results = await race([
      () => recordDecision(applicationId, recruiter.id, "ADVANCE"),
      () => recordDecision(applicationId, recruiter.id, "REJECT"),
    ]);
    await expectOneWinner(results, applicationId);
  });

  it("duas aprovações da última etapa em paralelo: aprova uma vez, fecha a vaga, um e-mail", async () => {
    const { recruiter, applicationId, jobId } = await setup();
    await recordDecision(applicationId, recruiter.id, "ADVANCE"); // vai para a Proposta final
    await vi.waitFor(() => expect(sendMail).toHaveBeenCalled());
    vi.mocked(sendMail).mockClear();

    const results = await race([
      () => recordDecision(applicationId, recruiter.id, "ADVANCE"),
      () => recordDecision(applicationId, recruiter.id, "ADVANCE"),
    ]);
    // Quem perde a trava da vaga já a encontra fechada (JOB_CLOSED); sem a trava, APPLICATION_CLOSED.
    await expectOneWinner(results, applicationId, ["APPLICATION_CLOSED", "JOB_CLOSED"]);
    expect((await prisma.application.findUniqueOrThrow({ where: { id: applicationId } })).status).toBe("APPROVED");
    expect((await prisma.job.findUniqueOrThrow({ where: { id: jobId } })).status).toBe("CLOSED");
    expect(await prisma.applicationStageHistory.count({ where: { applicationId, exitedAt: null } })).toBe(0);
  });

  it("o banco recusa duas etapas abertas para a mesma candidatura", async () => {
    const { applicationId } = await setup();
    const app = await prisma.application.findUniqueOrThrow({ where: { id: applicationId } });
    await expect(prisma.applicationStageHistory.create({ data: { applicationId, stageId: app.currentStageId } })).rejects.toSatisfy(
      (err) => err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002",
    );
  });
});
