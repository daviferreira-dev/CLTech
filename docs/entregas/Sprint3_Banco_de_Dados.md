# CLTech — Sprint 3: banco de dados final com dados de demonstração

Cartão 5 da Sprint 3. Reúne o dicionário de dados, as migrations, o RLS, os índices, o que o seed
cria, as contas de demonstração e uma revisão curta de performance. Revisado em 20/11/2026 contra
`prisma/schema.prisma`, `prisma/migrations/` e `prisma/seed.ts`. Os tipos abaixo foram lidos do
banco depois de aplicar as 13 primeiras migrations num Postgres 16 limpo, não copiados do schema.
Atualizado em 30/11/2026 com as migrations 14 a 16 (índices, RLS em todas as tabelas e vaga
arquivada), conferidas pelo SQL de cada uma.

Banco: PostgreSQL 16 (Supabase em produção, contêiner `cltech-postgres` local). Acesso por Prisma 6.
Os `id` são `text` com UUID gerado pelo Prisma no aplicativo (o banco não tem `DEFAULT` de UUID).
O diagrama do modelo está em `docs/diagramas/01_DER_PNG/`.

## 1. Resumo

- 25 tabelas e 20 tipos enumerados.
- 16 migrations: 14 de estrutura e índices, 1 de gatilho e 1 que liga o RLS em todas as tabelas. Veja a seção 3.
- RLS ligado nas 25 tabelas, conferido pelo CI a cada mudança. Veja a seção 4.
- 1 gatilho: `evaluation_immutable`, que impede `UPDATE` em `Evaluation`.
- Dados pessoais e textos livres cifrados com AES-256-GCM no aplicativo: 6 colunas, mais o arquivo do currículo no bucket.
- Seed idempotente: 8 vagas, 12 usuários, 10 candidaturas e 12 avaliações, entre outros dados (seção 7).

## 2. Dicionário de dados

Convenções: `timestamp(3)` é `timestamp without time zone` com milissegundos (o Prisma grava em UTC).
`text[]` é vetor de texto. Em "Observação", **cifrada** é AES-256-GCM aplicada pelo aplicativo
(`src/server/crypto.ts`, formato `v1:<iv>:<tag>:<dado>`); o banco só vê o texto cifrado.

### 2.1 Colunas protegidas

| Coluna | Proteção | Onde é aplicada |
|---|---|---|
| `Candidate.phone` | AES-256-GCM | `src/server/candidates/profile.ts` |
| `Resume.extractedText` | AES-256-GCM | `src/server/candidates/resume.ts` |
| Arquivo do currículo (bucket privado) | AES-256-GCM, antes de ir ao storage | `src/server/candidates/resume.ts`, `src/server/storage.ts` |
| `CodeDraft.sourceCode` | AES-256-GCM | `src/server/code-test/session.ts` |
| `CodeSubmission.sourceCode` | AES-256-GCM | `src/server/code-test/session.ts` |
| `Application.rejectionFeedback` | AES-256-GCM | `src/server/applications/decision.ts` |
| `InterviewEvaluation.comment` | AES-256-GCM | `src/server/applications/interview-evaluation.ts` |
| `User.passwordHash` | hash Argon2id (não é reversível) | `src/server/auth/register.ts`, `src/server/auth/password.ts` |
| `PasswordResetToken.tokenHash` | SHA-256 do token | `src/server/auth/password.ts` |

A chave vem de `ENCRYPTION_KEY`. Para trocar a chave, `ENCRYPTION_KEY_PREVIOUS` guarda a antiga e
`pnpm db:reencrypt` (`src/server/reencrypt.ts`) re-cifra as colunas acima sem apagar nada.
As colunas `access_token`, `refresh_token` e `id_token` de `Account` ficam nulas: o adaptador
do Auth.js não grava tokens e o script `prisma/scripts/006-limpa-tokens-oauth.sql` limpou os antigos.

### 2.2 Tipos enumerados

- `ApplicationStatus`: IN_PROGRESS, APPROVED, REJECTED, WITHDRAWN
- `ChallengeDifficulty`: EASY, MID, HARD
- `CodeExecutionStatus`: QUEUED, RUNNING, COMPLETED, TIMEOUT, SECURITY_VIOLATION, ERROR
- `CodeSubmittedBy`: CANDIDATE, TIME_EXPIRED
- `EducationLevel`: TECNICO, GRADUACAO, POS, MESTRADO, DOUTORADO, CURSO_LIVRE, OUTRO
- `EmailMoment`: APPLICATION_RECEIVED, STAGE_ADVANCED_RESUME_ANALYSIS, STAGE_ADVANCED_CODE_TEST, STAGE_ADVANCED_GITHUB_ANALYSIS, STAGE_ADVANCED_HR_INTERVIEW, STAGE_ADVANCED_TECH_INTERVIEW, STAGE_ADVANCED_FINAL_OFFER, REJECTED, APPROVED, JOB_CLOSED
- `EvaluationType`: RESUME_MATCH, GITHUB_ANALYSIS, CODE_TEST
- `ExternalAccountStatus`: PENDING, CONNECTED, UNAVAILABLE, DISCONNECTED
- `ExternalProvider`: GITHUB, LINKEDIN, LATTES
- `InterviewRecommendation`: ADVANCE, UNSURE, REJECT
- `JobStatus`: DRAFT, PUBLISHED, CLOSED
- `LanguageLevel`: BASICO, INTERMEDIARIO, AVANCADO, FLUENTE, NATIVO
- `MatchScoreStatus`: NOT_CALCULATED, PENDING, CALCULATED, FAILED
- `ProcessStageType`: RESUME_ANALYSIS, CODE_TEST, GITHUB_ANALYSIS, HR_INTERVIEW, TECH_INTERVIEW, FINAL_OFFER
- `RejectionReason`: TECHNICAL_SKILLS, CODE_TEST_SCORE, INTERVIEW_PERFORMANCE, REQUIREMENTS_NOT_MET, POSITION_FILLED, JOB_CLOSED, NO_RESPONSE, OTHER
- `ResumeParseStatus`: NOT_PARSED, PENDING, PARSED, FAILED
- `Seniority`: INTERN, JUNIOR, MID, SENIOR
- `StageEmailMode`: DEFAULT, TEMPLATE, CUSTOM, OFF
- `UserRole`: CANDIDATE, RECRUITER, ADMIN
- `WorkMode`: REMOTE, HYBRID, ONSITE

### 2.3 Tabelas

### Account

| Coluna | Tipo | Nulo | Padrão | Observação |
|---|---|---|---|---|
| `id` | text | não |  | PK |
| `userId` | text | não |  | FK → User (CASCADE) |
| `type` | text | não |  |  |
| `provider` | text | não |  |  |
| `providerAccountId` | text | não |  |  |
| `refresh_token` | text | sim |  | idem access_token |
| `access_token` | text | sim |  | tokens OAuth são descartados no login (prisma/scripts/006-limpa-tokens-oauth.sql); coluna existe por exigência do Auth.js |
| `expires_at` | integer | sim |  |  |
| `token_type` | text | sim |  |  |
| `scope` | text | sim |  |  |
| `id_token` | text | sim |  | idem access_token |
| `session_state` | text | sim |  |  |

### Application

| Coluna | Tipo | Nulo | Padrão | Observação |
|---|---|---|---|---|
| `id` | text | não |  | PK |
| `candidateId` | text | não |  | FK → Candidate (CASCADE) |
| `jobId` | text | não |  | FK → Job (CASCADE) |
| `resumeId` | text | não |  | FK → Resume (RESTRICT) |
| `currentStageId` | text | não |  | FK → ProcessStage (RESTRICT) |
| `status` | ApplicationStatus | não | IN_PROGRESS |  |
| `matchScore` | integer | sim |  | cópia do score RESUME_MATCH mais recente |
| `matchScoreStatus` | MatchScoreStatus | não | NOT_CALCULATED |  |
| `appliedAt` | timestamp(3) | não | agora |  |
| `updatedAt` | timestamp(3) | não |  |  |
| `rejectionFeedback` | text | sim |  | **cifrada** AES-256-GCM |
| `rejectionReason` | RejectionReason | sim |  | motivo interno, alimenta indicadores |

### ApplicationStageHistory

| Coluna | Tipo | Nulo | Padrão | Observação |
|---|---|---|---|---|
| `id` | text | não |  | PK |
| `applicationId` | text | não |  | FK → Application (CASCADE) |
| `stageId` | text | não |  | FK → ProcessStage (RESTRICT) |
| `enteredAt` | timestamp(3) | não | agora |  |
| `exitedAt` | timestamp(3) | sim |  |  |
| `decidedByUserId` | text | sim |  | FK → User (SET NULL) |
| `meetingAt` | timestamp(3) | sim |  |  |
| `meetingUrl` | text | sim |  |  |

### Candidate

| Coluna | Tipo | Nulo | Padrão | Observação |
|---|---|---|---|---|
| `id` | text | não |  | PK |
| `userId` | text | não |  | FK → User (CASCADE); único (1:1) |
| `phone` | text | sim |  | **cifrada** AES-256-GCM |
| `city` | text | sim |  |  |
| `state` | text | sim |  |  |
| `createdAt` | timestamp(3) | não | agora |  |
| `updatedAt` | timestamp(3) | não |  |  |
| `headline` | text | sim |  |  |
| `softSkills` | text[] | sim | {} |  |
| `summary` | text | sim |  |  |
| `technologies` | text[] | sim | {} | entram no cálculo de compatibilidade |
| `codeRunStartedAt` | timestamp(3) | sim |  | trava "uma execução de teste por vez" por candidato (migration 14) |

### Challenge

| Coluna | Tipo | Nulo | Padrão | Observação |
|---|---|---|---|---|
| `id` | text | não |  | PK |
| `title` | text | não |  |  |
| `statement` | text | não |  |  |
| `languages` | text[] | sim |  |  |
| `difficulty` | ChallengeDifficulty | não |  |  |
| `testCases` | jsonb | não |  | [{input, expectedOutput, hidden}]; casos ocultos nunca saem do servidor |
| `timeLimitSeconds` | integer | não | 10 |  |
| `createdAt` | timestamp(3) | não | agora |  |

### CodeDraft

| Coluna | Tipo | Nulo | Padrão | Observação |
|---|---|---|---|---|
| `id` | text | não |  | PK |
| `applicationId` | text | não |  | FK → Application (CASCADE) |
| `challengeId` | text | não |  | FK → Challenge (RESTRICT) |
| `stageId` | text | sim |  | FK → ProcessStage (SET NULL) |
| `language` | text | não |  |  |
| `sourceCode` | text | não |  | **cifrada** AES-256-GCM |
| `testRunCount` | integer | não | 0 | execuções de teste usadas (padrão máximo 20) |
| `startedAt` | timestamp(3) | não | agora |  |
| `updatedAt` | timestamp(3) | não |  |  |

### CodeSubmission

| Coluna | Tipo | Nulo | Padrão | Observação |
|---|---|---|---|---|
| `id` | text | não |  | PK |
| `applicationId` | text | não |  | FK → Application (CASCADE); único com challengeId: tentativa única (RN006) |
| `challengeId` | text | não |  | FK → Challenge (RESTRICT) |
| `language` | text | não |  |  |
| `sourceCode` | text | não |  | **cifrada** AES-256-GCM |
| `submittedAt` | timestamp(3) | não | agora |  |
| `executionStatus` | CodeExecutionStatus | não | QUEUED |  |
| `retryCount` | integer | não | 0 | retentativa automática da correção, máximo 1 por rodada |
| `submittedBy` | CodeSubmittedBy | não | CANDIDATE |  |
| `evaluationId` | text | sim |  | FK → Evaluation (SET NULL) |
| `gradingStartedAt` | timestamp(3) | sim |  |  |

### Education

| Coluna | Tipo | Nulo | Padrão | Observação |
|---|---|---|---|---|
| `id` | text | não |  | PK |
| `candidateId` | text | não |  | FK → Candidate (CASCADE) |
| `position` | integer | não |  |  |
| `institution` | text | não |  |  |
| `course` | text | não |  |  |
| `level` | EducationLevel | não |  |  |
| `startDate` | timestamp(3) | sim |  |  |
| `endDate` | timestamp(3) | sim |  |  |
| `inProgress` | boolean | não | false |  |

### EmailTemplate

| Coluna | Tipo | Nulo | Padrão | Observação |
|---|---|---|---|---|
| `id` | text | não |  | PK |
| `name` | text | não |  |  |
| `subject` | text | não |  |  |
| `body` | text | não |  |  |
| `defaultFor` | EmailMoment | sim |  | único: um modelo padrão por momento |
| `createdAt` | timestamp(3) | não | agora |  |
| `updatedAt` | timestamp(3) | não |  |  |

### Evaluation

| Coluna | Tipo | Nulo | Padrão | Observação |
|---|---|---|---|---|
| `id` | text | não |  | PK |
| `applicationId` | text | não |  | FK → Application (CASCADE) |
| `type` | EvaluationType | não |  |  |
| `score` | integer | não |  | imutável: trigger evaluation_immutable bloqueia UPDATE (RN003) |
| `justification` | jsonb | não |  |  |
| `version` | integer | não | 1 | nova análise insere nova versão, nunca altera |
| `createdAt` | timestamp(3) | não | agora |  |

### Experience

| Coluna | Tipo | Nulo | Padrão | Observação |
|---|---|---|---|---|
| `id` | text | não |  | PK |
| `candidateId` | text | não |  | FK → Candidate (CASCADE) |
| `position` | integer | não |  |  |
| `company` | text | não |  |  |
| `role` | text | não |  |  |
| `startDate` | timestamp(3) | não |  |  |
| `endDate` | timestamp(3) | sim |  |  |
| `isCurrent` | boolean | não | false |  |
| `description` | text | sim |  |  |

### ExternalAccount

| Coluna | Tipo | Nulo | Padrão | Observação |
|---|---|---|---|---|
| `id` | text | não |  | PK |
| `candidateId` | text | não |  | FK → Candidate (CASCADE) |
| `provider` | ExternalProvider | não |  |  |
| `externalUsername` | text | sim |  |  |
| `url` | text | sim |  |  |
| `status` | ExternalAccountStatus | não | PENDING |  |
| `unavailableReason` | text | sim |  |  |
| `lastSyncedAt` | timestamp(3) | sim |  |  |
| `createdAt` | timestamp(3) | não | agora |  |
| `updatedAt` | timestamp(3) | não |  |  |
| `verifiedAt` | timestamp(3) | sim |  | não nulo = dono provado por OAuth |
| `verifiedName` | text | sim |  |  |

### GithubProfile

| Coluna | Tipo | Nulo | Padrão | Observação |
|---|---|---|---|---|
| `id` | text | não |  | PK |
| `candidateId` | text | não |  | FK → Candidate (CASCADE) |
| `publicRepoCount` | integer | não | 0 |  |
| `languages` | jsonb | não |  |  |
| `activityLast90Days` | integer | não | 0 |  |
| `followers` | integer | não | 0 |  |
| `collectedAt` | timestamp(3) | não |  |  |

### InterviewEvaluation

| Coluna | Tipo | Nulo | Padrão | Observação |
|---|---|---|---|---|
| `id` | text | não |  | PK |
| `applicationId` | text | não |  | FK → Application (CASCADE) |
| `stageId` | text | não |  | FK → ProcessStage (CASCADE) |
| `evaluatorUserId` | text | não |  | FK → User (RESTRICT) |
| `scores` | jsonb | não |  | {critério: 1 a 5}, chaves validadas contra a etapa |
| `comment` | text | sim |  | **cifrada** AES-256-GCM |
| `recommendation` | InterviewRecommendation | não |  |  |
| `createdAt` | timestamp(3) | não | agora |  |
| `updatedAt` | timestamp(3) | não |  |  |

### Job

| Coluna | Tipo | Nulo | Padrão | Observação |
|---|---|---|---|---|
| `id` | text | não |  | PK |
| `title` | text | não |  |  |
| `description` | text | não |  |  |
| `company` | text | não |  |  |
| `location` | text | não |  |  |
| `workMode` | WorkMode | não |  |  |
| `seniority` | Seniority | não |  |  |
| `technologies` | text[] | sim |  | obrigatório para publicar (RN002) |
| `minimumRequirements` | text | não |  | obrigatório para publicar (RN002) |
| `status` | JobStatus | não | DRAFT |  |
| `createdById` | text | não |  | FK → User (RESTRICT) |
| `publishedAt` | timestamp(3) | sim |  |  |
| `createdAt` | timestamp(3) | não | agora |  |
| `updatedAt` | timestamp(3) | não |  |  |
| `approvedEmailBody` | text | sim |  |  |
| `approvedEmailMode` | StageEmailMode | não | DEFAULT |  |
| `approvedEmailSubject` | text | sim |  |  |
| `approvedEmailTemplateId` | text | sim |  | FK → EmailTemplate (RESTRICT) |
| `rejectedEmailBody` | text | sim |  |  |
| `rejectedEmailMode` | StageEmailMode | não | DEFAULT |  |
| `rejectedEmailSubject` | text | sim |  |  |
| `rejectedEmailTemplateId` | text | sim |  | FK → EmailTemplate (RESTRICT) |
| `archivedAt` | timestamp(3) | sim |  | vaga encerrada tirada da lista padrão, sem apagar candidaturas (migration 16) |

### JobMatch

| Coluna | Tipo | Nulo | Padrão | Observação |
|---|---|---|---|---|
| `id` | text | não |  | PK |
| `candidateId` | text | não |  | FK → Candidate (CASCADE) |
| `jobId` | text | não |  | FK → Job (CASCADE) |
| `score` | integer | não |  |  |
| `justification` | jsonb | não |  |  |
| `computedAt` | timestamp(3) | não | agora |  |
| `staleSince` | timestamp(3) | sim |  | não usado hoje: nada grava nesta coluna e não há job em segundo plano |

### Language

| Coluna | Tipo | Nulo | Padrão | Observação |
|---|---|---|---|---|
| `id` | text | não |  | PK |
| `candidateId` | text | não |  | FK → Candidate (CASCADE) |
| `position` | integer | não |  |  |
| `name` | text | não |  |  |
| `level` | LanguageLevel | não |  |  |

### PasswordResetToken

| Coluna | Tipo | Nulo | Padrão | Observação |
|---|---|---|---|---|
| `tokenHash` | text | não |  | PK; SHA-256 do token (o token em si nunca é guardado) |
| `userId` | text | não |  | FK → User (CASCADE) |
| `expiresAt` | timestamp(3) | não |  | 1 hora; uso único |

### ProcessStage

| Coluna | Tipo | Nulo | Padrão | Observação |
|---|---|---|---|---|
| `id` | text | não |  | PK |
| `jobId` | text | não |  | FK → Job (CASCADE) |
| `type` | ProcessStageType | não |  |  |
| `order` | integer | não |  |  |
| `config` | jsonb | não | {} | CODE_TEST: challengeId, languages, timeLimitMinutes, maxTestRuns; FINAL_OFFER: positions |
| `emailSubject` | text | sim |  |  |
| `emailBody` | text | sim |  |  |
| `emailMode` | StageEmailMode | não | DEFAULT |  |
| `emailTemplateId` | text | sim |  | FK → EmailTemplate (RESTRICT) |

### ProfileLink

| Coluna | Tipo | Nulo | Padrão | Observação |
|---|---|---|---|---|
| `id` | text | não |  | PK |
| `candidateId` | text | não |  | FK → Candidate (CASCADE) |
| `position` | integer | não |  |  |
| `label` | text | não |  |  |
| `url` | text | não |  |  |

### RateLimit

| Coluna | Tipo | Nulo | Padrão | Observação |
|---|---|---|---|---|
| `key` | text | não |  | PK; IP ou e-mail |
| `count` | integer | não |  |  |
| `resetAt` | timestamp(3) | não |  |  |

### Resume

| Coluna | Tipo | Nulo | Padrão | Observação |
|---|---|---|---|---|
| `id` | text | não |  | PK |
| `candidateId` | text | não |  | FK → Candidate (CASCADE) |
| `storageKey` | text | não |  | chave do arquivo no bucket privado (o arquivo também é cifrado) |
| `originalFilename` | text | não |  |  |
| `mimeType` | text | não |  |  |
| `sizeBytes` | integer | não |  |  |
| `isCurrent` | boolean | não | true | só um vigente por candidato; versões antigas ficam (FR-015) |
| `uploadedAt` | timestamp(3) | não | agora |  |
| `parseStatus` | ResumeParseStatus | não | NOT_PARSED |  |
| `extractedText` | text | sim |  | **cifrada** AES-256-GCM |

### Session

| Coluna | Tipo | Nulo | Padrão | Observação |
|---|---|---|---|---|
| `id` | text | não |  | PK |
| `sessionToken` | text | não |  | sem uso: a sessão é JWT |
| `userId` | text | não |  | FK → User (CASCADE) |
| `expires` | timestamp(3) | não |  |  |

### User

| Coluna | Tipo | Nulo | Padrão | Observação |
|---|---|---|---|---|
| `id` | text | não |  | PK |
| `email` | text | não |  | único (RN007) |
| `emailVerified` | timestamp(3) | sim |  |  |
| `name` | text | não |  |  |
| `passwordHash` | text | sim |  | hash Argon2id |
| `role` | UserRole | não | CANDIDATE |  |
| `createdAt` | timestamp(3) | não | agora |  |
| `updatedAt` | timestamp(3) | não |  |  |
| `passwordChangedAt` | timestamp(3) | sim |  | sessões emitidas antes desta data caem |
| `image` | text | sim |  | só https do GitHub/LinkedIn |

### VerificationToken

| Coluna | Tipo | Nulo | Padrão | Observação |
|---|---|---|---|---|
| `identifier` | text | não |  |  |
| `token` | text | não |  | sem uso |
| `expires` | timestamp(3) | não |  |  |


## 3. Migrations

Ficam em `prisma/migrations/`. Em produção rodam no `build` (`scripts/migrate-production.mjs`);
localmente, com `pnpm exec prisma migrate deploy` (ou `pnpm dev:setup`).

| # | Migration | O que faz |
|---|---|---|
| 1 | `20260912000000_init` | Cria o esquema inicial: usuários, Auth.js, candidato, vaga, etapas, candidatura, histórico, compatibilidade, desafios, rascunho, avaliação e submissão, com os enumerados e os índices únicos |
| 2 | `20260912000001_evaluation_immutability` | Função `evaluation_block_update()` e gatilho `evaluation_immutable` (BEFORE UPDATE em `Evaluation`): o score nunca muda (RN003) |
| 3 | `20261016144011_resume_extracted_text` | `Resume.extractedText` (texto do currículo, cifrado) |
| 4 | `20261021000000_profile_details` | Perfil profissional: `Experience`, `Education`, `Language`, `ProfileLink` e campos novos em `Candidate` |
| 5 | `20261026000000_code_submission_grading_started_at` | `CodeSubmission.gradingStartedAt`, para reenfileirar correção presa |
| 6 | `20261026120000_external_account_verified` | `ExternalAccount.verifiedAt` e `verifiedName` (posse da conta provada por OAuth) |
| 7 | `20261026150000_stage_meeting` | `ApplicationStageHistory.meetingAt` e `meetingUrl` (reunião da entrevista) |
| 8 | `20261030120000_stage_email_template` | `ProcessStage.emailSubject` e `emailBody` |
| 9 | `20261030180000_rate_limit` | Tabela `RateLimit` (limite de tentativas de login e cadastro) |
| 10 | `20261031120000_password_reset` | `PasswordResetToken` com índice em `userId`, e `User.passwordChangedAt` |
| 11 | `20261031131416_email_templates` | `EmailTemplate`, os enumerados `EmailMoment` e `StageEmailMode`, os campos de e-mail em `Job` e `ProcessStage`, e os 10 modelos padrão (um por momento) |
| 12 | `20261107034000_user_image` | `User.image` (foto do GitHub ou LinkedIn) |
| 13 | `20261107085410_avaliacao_rh` | `InterviewEvaluation`, os enumerados `RejectionReason` e `InterviewRecommendation`, `Application.rejectionReason` e `rejectionFeedback`, e RLS ligado na tabela nova |
| 14 | `20261119000000_indices_e_unicidade` | `Candidate.codeRunStartedAt`; 10 índices de chave estrangeira (seção 6); 2 índices únicos parciais: uma etapa aberta por candidatura e um currículo atual por candidato |
| 15 | `20261123000000_rls_todas_as_tabelas` | Liga o RLS nas 25 tabelas, igualando local, testes e produção |
| 16 | `20261130120000_job_archived_at` | `Job.archivedAt`, para arquivar vaga encerrada sem apagar dados |

O CI (`scripts/check-migrations.ts`) barra migration nova com `CREATE TABLE` sem
`ENABLE ROW LEVEL SECURITY` e qualquer comando destrutivo sem a linha `-- destrutiva-aprovada: <motivo>`.

## 4. RLS (Row Level Security)

O que o repositório garante:

- A migration 15 liga o RLS nas 25 tabelas. O CI confere a cada mudança, no banco criado só com
  `prisma migrate deploy`, que nenhuma tabela de `public` ficou com `relrowsecurity = false`
  (passo "RLS ligado em todas as tabelas" de `.github/workflows/ci.yml`).
- Nenhuma política (`CREATE POLICY`) existe. O aplicativo conecta com o dono do banco, que
  ignora o RLS. A API pública do Supabase (papel `anon`) fica sem ler nada, porque RLS ligado sem
  política nega tudo.
- A regra do time é: toda tabela nova liga o RLS na própria migration (`specs/DIVISAO-EQUIPE.md`,
  verificada pelo CI).

Histórico: até a migration 13, só `InterviewEvaluation` tinha RLS nas migrations; nas outras 24
tabelas o RLS de produção fora ligado à mão no Supabase (`docs/incidente.md`). A migration 15
(PR #33) liga o RLS em todas as tabelas antigas. Com ela, um banco criado só com
`prisma migrate deploy` (local, testes e produção) fica igual: RLS ligado em todas, sem política.

## 5. Gatilhos

| Gatilho | Tabela | Efeito |
|---|---|---|
| `evaluation_immutable` | `Evaluation` | Dispara antes de qualquer `UPDATE` e levanta exceção. Uma nova análise insere uma linha com `version` maior. Teste: `tests/integration/evaluation-immutable.test.ts` |

## 6. Índices e restrições

Todas as chaves primárias são `id` (exceto `PasswordResetToken.tokenHash` e `RateLimit.key`).
Índices além das chaves primárias, lidos de `pg_indexes`:

| Tabela | Índice | Tipo | Para quê |
|---|---|---|---|
| `User` | `User_email_key` (`email`) | único | RN007: um perfil por e-mail; login |
| `Account` | `(provider, providerAccountId)` | único | vínculo com GitHub/LinkedIn |
| `Session` | `sessionToken` | único | sem uso (sessão é JWT) |
| `VerificationToken` | `token` e `(identifier, token)` | único | sem uso |
| `Candidate` | `userId` | único | 1:1 com `User` |
| `ExternalAccount` | `(candidateId, provider)` | único | uma conta por provedor |
| `GithubProfile` | `candidateId` | único | um resumo por candidato |
| `ProcessStage` | `(jobId, order)` | único | ordem única no pipeline |
| `Application` | `(candidateId, jobId)` | único | FR-022: uma candidatura por vaga, mesmo com envios simultâneos |
| `JobMatch` | `(candidateId, jobId)` | único | uma compatibilidade por par |
| `CodeDraft` | `(applicationId, challengeId)` | único | um rascunho por desafio |
| `CodeSubmission` | `(applicationId, challengeId)` | único | RN006: tentativa única |
| `InterviewEvaluation` | `(applicationId, stageId, evaluatorUserId)` | único | uma ficha por avaliador e etapa |
| `EmailTemplate` | `defaultFor` | único | um modelo padrão por momento |
| `Experience`, `Education`, `Language`, `ProfileLink` | `candidateId` | comum | listas do perfil |
| `PasswordResetToken` | `userId` | comum | apagar em cascata sem varrer a tabela |
| `Account`, `Session` | `userId` | comum | migration 14: exclusão em cascata do usuário |
| `Application` | `jobId`, `resumeId`, `currentStageId` | comum | migration 14: lista de candidatos da vaga, funil do painel |
| `ApplicationStageHistory` | `applicationId`, `stageId` | comum | migration 14: histórico da candidatura |
| `Evaluation` | `applicationId` | comum | migration 14: avaliações de uma candidatura |
| `JobMatch` | `jobId` | comum | migration 14: exclusão em cascata da vaga |
| `Resume` | `candidateId` | comum | migration 14: currículos do candidato |
| `ApplicationStageHistory` | `applicationId` onde `exitedAt IS NULL` | único parcial | migration 14: no máximo uma etapa aberta por candidatura |
| `Resume` | `candidateId` onde `isCurrent` | único parcial | migration 14: um currículo atual por candidato |

Chaves estrangeiras (`ON DELETE`): `CASCADE` em tudo que pertence ao candidato, à vaga ou à
candidatura (excluir a conta apaga o perfil, as candidaturas e as submissões, LGPD). `RESTRICT`
em `Application.resumeId`, `Application.currentStageId`, `Job.createdById`,
`InterviewEvaluation.evaluatorUserId`, nas FKs para `Challenge` e nos modelos de e-mail (quem
usa um modelo volta ao padrão antes de ele ser excluído). `SET NULL` em
`ApplicationStageHistory.decidedByUserId`, `CodeDraft.stageId` e `CodeSubmission.evaluationId`.

## 7. O que o seed cria

Comando (banco local):

```powershell
pnpm exec prisma migrate deploy
pnpm db:seed
```

O seed (`prisma/seed.ts`) é idempotente: rodar de novo não duplica nada. Conferido num banco
limpo e em duas rodadas seguidas (as contagens não mudaram). Todos os dados são fictícios:
nomes inventados, e-mails em `example.com` e GitHub de mentira.

| Dado | Quantidade | Detalhe |
|---|---|---|
| Usuários | 12 | 1 recrutador, 1 administrador, 10 candidatos |
| Vagas | 8 | 5 publicadas, 1 rascunho, 2 encerradas |
| Desafios de código | 12 | Catálogo de `prisma/challenges.ts` (fáceis, médios e difíceis) |
| Candidaturas | 10 | Em andamento, aprovadas e reprovadas (abaixo) |
| Histórico de etapas | 22 | Uma linha por etapa percorrida, com reunião marcada nas entrevistas |
| Avaliações automáticas | 12 | `RESUME_MATCH` em 9 candidaturas (a antiga do Candidato Demo não tem), `GITHUB_ANALYSIS` (Felipe) e `CODE_TEST` (Carla e Elisa) |
| Testes de código | 2 corrigidos, 1 em andamento | Carla 100% e Elisa 50% (`COMPLETED`, com `Evaluation`); Diego com rascunho |
| Fichas de entrevista do RH | 2 | Bruno e Iara, com notas de 1 a 5, recomendação e comentário cifrado |
| Compatibilidade (`JobMatch`) | 50 | Cada candidato nas 5 vagas publicadas |
| Modelos de e-mail | 11 | 10 padrões (vêm da migration) e 1 livre ("Boas-vindas ao time") |
| Currículos | 10 | Texto extraído cifrado; PDF no storage local se `STORAGE_ENDPOINT="local"` |

Vagas:

| Vaga | Status | Observação |
|---|---|---|
| Desenvolvedor(a) Backend Node.js Júnior | Publicada | Pipeline: currículo, entrevista RH, entrevista técnica, proposta final |
| Desenvolvedor(a) Frontend React Pleno | Publicada | Currículo, GitHub, teste de código, entrevista técnica, proposta final |
| Engenheiro(a) de Software Sênior | Publicada | Sem candidaturas (serve para o candidato demo se candidatar) |
| Estagiário(a) de Desenvolvimento | Publicada | Sem candidaturas |
| Desenvolvedor(a) Full-Stack Pleno | Publicada | E-mail próprio (CUSTOM) na entrevista técnica |
| Analista de QA Pleno | Rascunho | Mostra o construtor de vagas |
| Analista de Dados Júnior | Encerrada | Preenchida: e-mail de aprovado usa o modelo livre |
| Vaga Encerrada — Suporte Técnico | Encerrada | Mantida da Sprint 1: candidatura antiga em andamento numa vaga fechada |

Candidaturas:

| Candidato | Vaga | Situação |
|---|---|---|
| Ana Lima | Backend Júnior | Em andamento: entrevista de RH com reunião marcada; parada há mais de 7 dias |
| Bruno Carvalho | Backend Júnior | Em andamento: entrevista técnica; tem ficha do RH (recomenda avançar) |
| Carla Menezes | Frontend Pleno | Em andamento: teste de código **corrigido, nota 100** |
| Diego Rocha | Frontend Pleno | Em andamento: teste de código com rascunho salvo, ainda não enviado |
| Elisa Ferraz | Frontend Pleno | Reprovada no teste de código (nota 50), com motivo e retorno cifrado |
| Felipe Andrade | Full-Stack Pleno | Em andamento: análise de GitHub (conta conectada e avaliação) |
| Gabriela Nunes | Full-Stack Pleno | Em andamento: análise de currículo (acabou de se candidatar) |
| Iara Campos | Analista de Dados | **Aprovada** na proposta final; tem ficha do RH |
| Joel Pires | Analista de Dados | Reprovado porque a vaga foi preenchida |
| Candidato Demo | Vaga Encerrada — Suporte Técnico | Em andamento numa vaga encerrada (caso de borda) |

Para os indicadores de velocidade (spec 010): Ana, Bruno e Carla estão há mais de 7 dias na etapa atual
(candidatos parados e resumo diário ao recrutador); as vagas publicadas datam de 20 dias antes do seed e
a vaga de Analista de Dados chegou à proposta final 14 dias depois de publicada.

Sobre **e-mails**: o sistema não grava e-mails enviados (`src/server/email/mailer.ts` envia por SMTP
e só registra falhas no log). O que existe no banco são os modelos (`EmailTemplate`) e a
configuração por etapa e por vaga (`emailMode`, `emailTemplateId`, `emailSubject`, `emailBody`).
O seed cobre os três modos: padrão (todas as vagas), modelo da biblioteca (vaga encerrada) e
texto próprio (entrevista técnica da vaga Full-Stack). Para ver e-mails chegando, configure
`SMTP_HOST`, `SMTP_USER` e `SMTP_PASS` apontando para uma caixa local de testes, como o Mailpit; sem
SMTP o envio fica desligado e nada quebra.

## 8. Contas de demonstração

Só para ambiente local. **A senha é a mesma para todas** e está em `DEMO_PASSWORD` no
`prisma/seed.ts`: `Senha123!`. Nunca rode o seed em produção.

| Papel | E-mail | Para que serve |
|---|---|---|
| Recrutador | `recrutador@3aq.dev` | Painel, vagas, candidaturas, fichas, modelos de e-mail |
| Administrador | `admin@3aq.dev` | Tudo do recrutador, mais criar e editar desafios do catálogo (só `ADMIN`) |
| Candidato (sem candidaturas ativas) | `candidato.demo@example.com` | Roteiro "candidatar-se do zero" |
| Candidata (teste corrigido) | `carla.menezes@example.com` | Ver o resultado do teste de código |
| Candidato (teste em andamento) | `diego.rocha@example.com` | Retomar o rascunho do teste |
| Candidato (entrevista) | `bruno.carvalho@example.com` | Entrevista técnica agendada |
| Candidata (aprovada) | `iara.campos@example.com` | Candidatura aprovada |
| Candidata (reprovada) | `elisa.ferraz@example.com` | Reprovação com retorno |

Os outros candidatos (`ana.lima`, `felipe.andrade`, `gabriela.nunes`, `joel.pires`, todos
`@example.com`) usam a mesma senha. As contas não têm vínculo real com GitHub ou LinkedIn.

## 9. Revisão de performance

Escala: o banco de demonstração tem poucas dezenas de linhas, então o Postgres lê tudo por
varredura e qualquer índice é irrelevante agora. Esta seção avalia o que muda quando a base crescer.
Nada foi medido em carga; o que está aqui vem do plano (`EXPLAIN`) e de leitura das consultas.

**O que já está bem servido**

- Candidatura duplicada, login, vínculo OAuth, ordem da etapa no pipeline, rascunho e submissão do
  teste: todos têm índice único que cobre a consulta e garante a regra no banco.
- Listas do perfil e exclusão em cascata do usuário: índices em `candidateId` e `userId`.
- Compatibilidade da listagem de vagas: guardada em `JobMatch`; `computeMissingMatches` calcula
  na leitura só o que ainda falta (PR #28) e grava, então cada par é calculado uma vez.
- Correção do teste: `UPDATE ... WHERE executionStatus = 'QUEUED'` é condicional e barato; só uma
  correção roda por submissão.

**Atualização de 30/11/2026:** a análise abaixo foi feita antes da migration 14 (PR #32). Ela criou
os índices de `Application.jobId`, `Application.currentStageId`, `ApplicationStageHistory.applicationId`,
`Evaluation.applicationId` e `JobMatch.jobId`. Continuam sem índice próprio só o composto
`Evaluation(applicationId, type, version)`, `Job(status, publishedAt)` e a varredura de rascunhos,
todos irrelevantes no volume atual.

**Consultas sem índice de apoio, na análise de 20/11** (todas em tabelas pequenas, sem custo perceptível)

| Consulta (onde roda) | Filtro | Situação | Índice sugerido |
|---|---|---|---|
| Candidaturas de uma vaga (`applications/list-for-job.ts`) e contagem de aprovados (`decision.ts`) | `Application.jobId` (+ `status`) | O único índice com `jobId` é o composto `(candidateId, jobId)`, que não serve a filtro só por `jobId`: o planejador varre o índice inteiro ou a tabela | `(jobId, status)` |
| Etapa atual e funil do painel | `Application.currentStageId` | Sem índice (a FK não cria um sozinha no Postgres) | `(currentStageId)` |
| Histórico de uma candidatura (decisão e detalhe da candidatura) | `ApplicationStageHistory.applicationId` | Plano com varredura da tabela inteira, mesmo com varredura sequencial desligada | `(applicationId)` |
| Última avaliação por tipo (`stage-analysis.ts`) | `Evaluation.applicationId, type, version` | Sem índice; a tabela cresce a cada análise (nova versão) | `(applicationId, type, version DESC)` |
| Vagas publicadas na listagem pública | `Job.status`, ordenação por `publishedAt` | Varredura e ordenação em memória; irrelevante até milhares de vagas | `(status, publishedAt DESC)` |
| Exclusão em cascata de uma vaga | `JobMatch.jobId` | O composto começa por `candidateId`; a consulta só por `candidateId` (listagem) já é atendida | `(jobId)` |
| Varredura de prazos do teste (`expireOverdueDrafts`) | `CodeDraft` de candidaturas em andamento | Lê todos os rascunhos uma vez por dia e filtra no aplicativo | só se o volume de rascunhos passar de milhares |

Os índices simples da tabela acima entraram na migration 14, de `CREATE INDEX` sem mudança de dado.
Os compostos ficaram de fora porque, com a base atual, não mudariam nenhum tempo.
Em produção convém criar com `CREATE INDEX CONCURRENTLY` para não travar escrita (por isso fora da
transação do Prisma).

**Pontos de atenção**

- `Application` tem o gargalo natural do sistema, porque quase toda consulta do recrutador parte dela.
  Os índices acima atacam isso.
- `Evaluation` só cresce (imutável + versões). Aceitável pelo volume esperado; o índice sugerido mantém
  a busca da "última versão" constante.
- Colunas cifradas (`phone`, `extractedText`, `sourceCode`, textos) não são pesquisáveis no banco:
  a busca de candidatos usa `technologies` (vetor de texto) e o texto do currículo é decifrado no
  aplicativo. Se a busca por texto crescer, o caminho é um índice GIN em `Candidate.technologies`,
  não indexar texto cifrado.
- Consultas com `FOR UPDATE` em `Job` (aprovação concorrente na última etapa) serializam só as
  aprovações da mesma vaga, o que é o comportamento desejado.

## 10. Pendências

1. ~~RLS fora das migrations~~ **Resolvida** pela migration 15 (PR #33); o CI confere a cada mudança.
2. ~~Índices de performance~~ **Resolvida em parte** pela migration 14 (PR #32). Faltam só os
   compostos da seção 9, sem efeito no volume atual.
3. **`Session` e `VerificationToken`**: tabelas do Auth.js sem uso (a sessão é JWT). Podem ser
   removidas numa sprint futura, com migration marcada como destrutiva.
4. O seed não cria e-mails enviados (o sistema não os armazena). A demonstração de e-mail depende de
   SMTP local configurado.
