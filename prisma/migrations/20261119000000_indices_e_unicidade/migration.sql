-- Trava "uma execução de teste de código por vez" por candidato (code-test/session.ts).
-- AlterTable
ALTER TABLE "Candidate" ADD COLUMN     "codeRunStartedAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "Account_userId_idx" ON "Account"("userId");

-- CreateIndex
CREATE INDEX "Application_jobId_idx" ON "Application"("jobId");

-- CreateIndex
CREATE INDEX "Application_resumeId_idx" ON "Application"("resumeId");

-- CreateIndex
CREATE INDEX "Application_currentStageId_idx" ON "Application"("currentStageId");

-- CreateIndex
CREATE INDEX "ApplicationStageHistory_applicationId_idx" ON "ApplicationStageHistory"("applicationId");

-- CreateIndex
CREATE INDEX "ApplicationStageHistory_stageId_idx" ON "ApplicationStageHistory"("stageId");

-- CreateIndex
CREATE INDEX "Evaluation_applicationId_idx" ON "Evaluation"("applicationId");

-- CreateIndex
CREATE INDEX "JobMatch_jobId_idx" ON "JobMatch"("jobId");

-- CreateIndex
CREATE INDEX "Resume_candidateId_idx" ON "Resume"("candidateId");

-- CreateIndex
CREATE INDEX "Session_userId_idx" ON "Session"("userId");

-- Índices parciais únicos (o Prisma 6 não descreve WHERE no schema; ver comentários em schema.prisma).
-- Antes de criar, corrige o que uma corrida antiga possa ter deixado, para o deploy não falhar:
-- só fecha/desmarca as linhas duplicadas, nada é apagado.

-- Uma só etapa aberta por candidatura. Fica aberta a da etapa atual da candidatura
-- (Application.currentStageId); no empate, a mais recente. As outras fecham quando ela começou
-- (ou quando elas mesmas começaram, se depois).
UPDATE "ApplicationStageHistory" h
SET "exitedAt" = GREATEST(h."enteredAt", newest."enteredAt")
FROM (
  SELECT DISTINCT ON (sh."applicationId") sh."applicationId", sh."id", sh."enteredAt"
  FROM "ApplicationStageHistory" sh
  JOIN "Application" a ON a."id" = sh."applicationId"
  WHERE sh."exitedAt" IS NULL
  ORDER BY sh."applicationId", (sh."stageId" = a."currentStageId") DESC, sh."enteredAt" DESC, sh."id" DESC
) newest
WHERE h."applicationId" = newest."applicationId" AND h."exitedAt" IS NULL AND h."id" <> newest."id";

CREATE UNIQUE INDEX "ApplicationStageHistory_open_key" ON "ApplicationStageHistory"("applicationId") WHERE "exitedAt" IS NULL;

-- Um só currículo vigente por candidato: fica o enviado por último.
UPDATE "Resume" r
SET "isCurrent" = false
FROM (
  SELECT DISTINCT ON ("candidateId") "candidateId", "id"
  FROM "Resume"
  WHERE "isCurrent"
  ORDER BY "candidateId", "uploadedAt" DESC, "id" DESC
) newest
WHERE r."candidateId" = newest."candidateId" AND r."isCurrent" AND r."id" <> newest."id";

CREATE UNIQUE INDEX "Resume_current_key" ON "Resume"("candidateId") WHERE "isCurrent";
