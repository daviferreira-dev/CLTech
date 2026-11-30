# API da CLTech — referência final (Sprint 3)

Documento único da API HTTP. Consolida os contratos da Sprint 1
([`specs/001-portal-candidatura/contracts/api.md`](../specs/001-portal-candidatura/contracts/api.md))
e da Sprint 2 ([`specs/002-painel-de-recrutamento/contracts/api.md`](../specs/002-painel-de-recrutamento/contracts/api.md)),
acrescenta as rotas criadas depois e foi **conferido rota a rota contra `src/app/api/**/route.ts`**
e os schemas zod de [`src/lib/validation/`](../src/lib/validation/). Onde um contrato antigo
diverge deste arquivo, vale este.

São **44 arquivos `route.ts`** (a rota do Auth.js conta como um), com 57 combinações método + caminho.

## Convenções

- Base `/api`. Corpo e resposta em JSON, exceto o upload de currículo (`multipart/form-data`) e os
  downloads (`GET /api/me/data-export`, `GET /api/resumes/{id}/download`).
- **Autenticação**: cookie de sessão do Auth.js, estratégia JWT (divergência D10 do ERS). O papel é
  relido no banco a cada chamada (`requireRole` / `requireSession`): quem foi rebaixado ou excluído
  perde o acesso na hora.
- **Papéis**: `CANDIDATE`, `RECRUITER`, `ADMIN`. Sem sessão → `401`; papel errado → `403`. Rotas
  `/api/me/*` só aceitam `CANDIDATE`; `/api/recruiter/*` aceitam `RECRUITER` e `ADMIN` (exceto onde
  indicado "só `ADMIN`"). A 3aq é uma organização só: todo recrutador vê todas as vagas e
  candidaturas. A matriz de acesso é provada por `tests/integration/lgpd-access.test.ts`.
- **Nenhuma rota escreve ou altera nota** (`Evaluation`, `JobMatch`): o score só nasce por inserção
  nos fluxos automáticos e o banco bloqueia `UPDATE` por trigger (RN003).
- Corpo malformado (JSON inválido) → `400 VALIDATION_ERROR`, nunca `500`.
- Mensagens de erro e validação saem em português (`z.locales.ptBR()` em `src/lib/errors.ts`).

### Formato de erro

Definido em [`src/lib/errors.ts`](../src/lib/errors.ts). Sempre:

```json
{ "error": { "code": "RESUME_REQUIRED", "message": "Anexe um currículo antes de se candidatar." } }
```

Alguns erros acrescentam campos ao lado de `code` e `message` (ex.: `missing` em `INCOMPLETE_JOB`,
`remainingRuns` em `TEST_RUNS_EXHAUSTED`). Em erro de validação, `message` traz só o **primeiro**
campo com problema.

### Códigos de erro

Erros genéricos (`Errors` em `src/lib/errors.ts`):

| HTTP | `code` | Quando |
|---|---|---|
| 400 | `VALIDATION_ERROR` | corpo, query ou parâmetro inválido |
| 401 | `UNAUTHENTICATED` | sem sessão, sessão de usuário que não existe mais, ou segredo de cron errado |
| 403 | `FORBIDDEN` | papel sem permissão |
| 404 | `NOT_FOUND` | recurso inexistente ("Vaga não encontrada.") |
| 409 | (específico) | conflito de estado — ver tabela abaixo |
| 413 | `PAYLOAD_TOO_LARGE` | currículo acima de 5 MB |
| 415 | `UNSUPPORTED_MEDIA_TYPE` | currículo que não é PDF/DOCX válido |
| 422 | (específico) | regra de negócio violada — ver tabela abaixo |
| 429 | `RATE_LIMITED` | limite de uso estourado (seção [Limites de uso](#limites-de-uso-429)) |
| 500 | `INTERNAL_ERROR` | erro inesperado; o detalhe fica só no log do servidor, sem dado pessoal |
| 503 | `SANDBOX_UNAVAILABLE` | sandbox de código fora do ar |

Códigos de regra de negócio (409 e 422) usados pelas rotas:

| HTTP | `code` | Rota(s) | Significado |
|---|---|---|---|
| 409 | `REGISTRATION_FAILED` | `POST /auth/register` | e-mail já cadastrado (mensagem genérica, sem enumeração) |
| 409 | `ALREADY_APPLIED` | `POST /jobs/{id}/apply` | candidato já inscrito na vaga |
| 409 | `JOB_LOCKED` | `PATCH /recruiter/jobs/{id}`, `PUT …/stages` | tecnologias, requisitos e pipeline travam após publicar |
| 409 | `ALREADY_PUBLISHED` | `POST …/publish` | vaga não está em rascunho |
| 409 | `JOB_CLOSED` | `POST …/publish`, `POST …/close`, decisões | vaga já encerrada |
| 409 | `NOT_PUBLISHED` | `POST …/close` | só vagas publicadas podem ser encerradas |
| 409 | `NOT_CLOSED` | `POST …/reopen`, `POST …/archive` | só vagas encerradas |
| 409 | `JOB_ARCHIVED` | `POST …/reopen` | desarquive a vaga antes de reabrir |
| 409 | `POSITIONS_FILLED` | `POST …/reopen` | todas as posições já foram preenchidas |
| 409 | `APPLICATION_CLOSED` | `POST …/decision`, `…/bulk-decision` | candidatura já decidida |
| 409 | `STAGE_CLOSED` | `PUT …/interview-evaluation` | candidatura já saiu da etapa da ficha |
| 409 | `NOT_INTERVIEW_STAGE` | `PUT …/interview-evaluation` | a ficha só existe em etapas de entrevista |
| 409 | `CHALLENGE_IN_USE` | `PATCH /recruiter/challenges/{id}` | desafio usado por vaga não muda os casos |
| 409 | `ALREADY_SUBMITTED` | rotas do teste de código | já submeteu (índice único) |
| 409 | `TIME_EXPIRED` | rotas do teste de código | prazo venceu; o último rascunho foi submetido |
| 409 | `RUN_IN_PROGRESS` | `POST …/code-test/run` | outra execução do mesmo candidato em andamento |
| 409 | `TEMPLATE_IS_DEFAULT` | `DELETE /recruiter/email-templates/{id}` | modelo padrão de um momento não se exclui |
| 422 | `RESUME_REQUIRED` | `POST /jobs/{id}/apply` | sem currículo vigente |
| 422 | `JOB_NOT_OPEN` | `POST /jobs/{id}/apply` | vaga não publicada ou sem etapas |
| 422 | `INCOMPLETE_JOB` | `POST …/publish` | faltam campos; lista em `missing` |
| 422 | `NOT_AVAILABLE_YET` | `GET …/code-test` | candidatura fora da etapa de teste de código |
| 422 | `CODE_TEST_NOT_CONFIGURED` | `GET …/code-test` | etapa sem desafio, ou desafio removido |
| 422 | `TEST_RUNS_EXHAUSTED` | `POST …/code-test/run` | já usou as 20 execuções (`remainingRuns: 0`) |
| 422 | `CONFIRMATION_REQUIRED` | `DELETE /me/account` | confirmação ausente ou diferente de `EXCLUIR` |
| 422 | `RESET_TOKEN_INVALID` | `POST /auth/password/reset` | link expirado ou já usado |
| 422 | `NO_PASSWORD` | `POST /me/password` | conta que só entra por GitHub/LinkedIn não tem senha atual |

### Limites de uso (429)

Contador em tabela do Postgres (`RateLimit`), janela fixa de **15 minutos**, valendo para todas as
instâncias da Vercel ao mesmo tempo ([`src/server/auth/rate-limit.ts`](../src/server/auth/rate-limit.ts)).
O IP é o primeiro valor de `x-forwarded-for`. Estourado o limite, a resposta é
`429 RATE_LIMITED` com `message` do tipo "Muitas tentativas. Tente de novo em N minutos."

| Ação | Chave | Limite por janela | Conta |
|---|---|---|---|
| Login (`credentials`) | e-mail | 5 | só as falhas; acertar a senha zera o contador |
| Login (`credentials`) | IP | 30 | só as falhas |
| Cadastro | e-mail | 5 | toda tentativa (cada uma custa um hash Argon2) |
| Cadastro | IP | 30 | toda tentativa |
| Esqueci a senha | e-mail | 3 | todo pedido (cada um manda e-mail) |
| Esqueci a senha / redefinir senha | IP | 20 | todo pedido |
| Trocar senha logado | usuário | 5 | toda tentativa |

Outros limites de uso que **não** são 429: 20 execuções de teste por desafio
(`TEST_RUNS_EXHAUSTED`, 422), até 20 candidaturas por decisão em lote (400), currículo de até 5 MB (413).

> O login por e-mail e senha é feito pelo Auth.js (`POST /api/auth/callback/credentials`); ao estourar
> o limite, o Auth.js devolve a falha de login da tela, não o JSON de erro acima.

---

## Autenticação — RF01

### `POST /api/auth/register` — público
Cria conta com papel `CANDIDATE` e já autentica.

**Body** (`registerSchema`): `{ name, email, password }` — `name` obrigatório, `email` válido (normalizado
para minúsculas), `password` com no mínimo 8 caracteres.
**201**: `{ user: { id, name, email, role: "CANDIDATE" } }` + cookie de sessão.
**409 `REGISTRATION_FAILED`** · **429** (e-mail e IP) · **400**.

### `GET|POST /api/auth/[...nextauth]` — Auth.js, público
Login por e-mail e senha (`credentials`, Argon2id), GitHub e LinkedIn (este só quando configurado),
sessão (`GET /api/auth/session`), saída (`POST /api/auth/signout`) e callbacks OAuth. OAuth com
e-mail já cadastrado vincula à conta existente; no primeiro acesso cria o usuário `CANDIDATE`. Tokens
do provedor **não** são gravados (spec 006).

### `GET /api/auth/post-login` — público
Redireciona (302) conforme o papel da sessão: `CANDIDATE` → `/vagas`; `RECRUITER`/`ADMIN` →
`/recrutamento`; sem sessão → `/entrar`. É o `callbackUrl` de toda tela de login. Com `?via=linkedin`,
o candidato que nunca informou o link do LinkedIn cai em `/perfil?conectar=LINKEDIN`.

### `POST /api/auth/password/forgot` — público
Pede o e-mail de redefinição de senha.
**Body** (`forgotPasswordSchema`): `{ email }`.
**202**: `{ ok: true }` — **sempre**, exista o e-mail ou não (sem enumeração). **429** · **400**.

### `POST /api/auth/password/reset` — público
Define a senha nova a partir do link recebido por e-mail.
**Body** (`resetPasswordSchema`): `{ token, password, confirm }` — `password` ≥ 8 caracteres e igual a `confirm`.
**200**: `{ ok: true }`. **422 `RESET_TOKEN_INVALID`** · **429** (IP) · **400**.

### `POST /api/me/password` — `CANDIDATE`
Troca de senha com a conta logada.
**Body** (`changePasswordSchema`): `{ currentPassword, password, confirm }`.
**200**: `{ ok: true }`. Derruba todas as sessões e abre uma nova para quem trocou.
**400** senha atual incorreta ou confirmação diferente · **422 `NO_PASSWORD`** · **429**.

---

## Vagas e candidatura — RF03, RN001

### `GET /api/jobs` — público
**Query** (`jobListQuerySchema`): `q`, `technology`, `workMode` (`REMOTE`|`HYBRID`|`ONSITE`),
`seniority` (`INTERN`|`JUNIOR`|`MID`|`SENIOR`), `page` (≥ 1, padrão 1), `pageSize` (1–50, padrão 20).
**200**:
```json
{
  "items": [{
    "id": "…", "title": "…", "company": "…", "location": "…",
    "workMode": "REMOTE", "seniority": "MID", "technologies": ["React", "Node"],
    "matchScore": { "status": "CALCULATED", "value": 72 }
  }],
  "page": 1, "pageSize": 20, "total": 5
}
```
Só vagas `PUBLISHED`, mais recentes primeiro. `matchScore` só aparece para candidato logado:
`{ "status": "NEEDS_RESUME" }` sem currículo vigente; omitido sem sessão, para recrutador ou quando
ainda não foi calculado. Nunca calcula na hora: lê `JobMatch` (RNF03).

### `GET /api/jobs/{id}` — público
**200**: vaga + `status` + `stages: [{ type, order }]`; para candidato logado, também `matchScore` com
`matched` e `missing` (tecnologias encontradas e ausentes).
**404**: vaga inexistente ou não publicada, **exceto** para o candidato já inscrito nela.

### `POST /api/jobs/{id}/apply` — `CANDIDATE`
Calcula o score de compatibilidade e, **na mesma transação**, cria a candidatura na 1ª etapa, o
histórico de etapa e `Evaluation(RESUME_MATCH)` — mais `Evaluation(GITHUB_ANALYSIS)` se a vaga tem
essa etapa e o candidato tem GitHub coletado (RN001). Sem corpo.
**201**: `{ applicationId, currentStage: { type, order }, appliedAt, matchScoreStatus: "CALCULATED" }`
**409 `ALREADY_APPLIED`** · **422 `RESUME_REQUIRED`** · **422 `JOB_NOT_OPEN`** · **404**.

### `GET /api/me/applications` — `CANDIDATE`
**200**: array de `{ applicationId, job: { id, title, company }, appliedAt, currentStage: { type, order }, status, matchScoreStatus }`.

---

## Perfil do candidato — RF02

### `GET /api/me/profile` — `CANDIDATE`
**200**:
```json
{
  "name": "…", "email": "…", "phone": "…", "city": "…", "state": "SP",
  "details": {
    "headline": "Dev Backend Pleno", "summary": "…",
    "technologies": ["Node"], "softSkills": ["Comunicação"],
    "experiences": [{ "company": "…", "role": "…", "startDate": "2024-01", "endDate": null, "isCurrent": true, "description": "…" }],
    "educations": [{ "institution": "…", "course": "…", "level": "GRADUACAO", "startDate": "…", "endDate": "…", "inProgress": false }],
    "languages": [{ "name": "Inglês", "level": "AVANCADO" }],
    "links": [{ "label": "Portfólio", "url": "https://…" }]
  },
  "externalAccounts": [{ "provider": "GITHUB", "status": "CONNECTED", "externalUsername": "…", "unavailableReason": null, "lastSyncedAt": "…" }],
  "githubProfile": { "publicRepoCount": 23, "languages": [{ "name": "TypeScript", "bytes": 1000, "share": 0.6 }], "activityLast90Days": 140, "collectedAt": "…" },
  "resume": { "id": "…", "originalFilename": "cv.pdf", "sizeBytes": 214003, "uploadedAt": "…" }
}
```
`phone` é decifrado no servidor. `githubProfile` e `resume` podem vir `null`.

### `PATCH /api/me/profile` — `CANDIDATE`
**Body** (`updateProfileSchema`, todos opcionais): `name`, `phone` (8–20), `city`, `state` (UF, 2 letras),
`headline` (≤ 120), `summary` (≤ 2000), `technologies`, `softSkills`, `experiences`, `educations`,
`languages`, `links`. Cada lista enviada **substitui** a anterior inteira. Mudar `technologies`
recalcula a compatibilidade com as vagas.
**200**: o perfil no mesmo formato do `GET`. **400**.

### `POST /api/me/resume` — `CANDIDATE`
`multipart/form-data`, campo `file`. Validação no servidor: extensão, MIME (PDF ou DOCX), tamanho
≤ 5 MB e assinatura do arquivo (`%PDF` / `PK\x03\x04`). Extrai o texto (cifrado em repouso) e recalcula
a compatibilidade em segundo plano.
**201**: `{ id, originalFilename, sizeBytes, uploadedAt, draft }` — `draft` é a sugestão de perfil lida do
currículo, ou `null` se o texto não pôde ser lido.
**400** (sem o campo `file`) · **413** · **415**. O currículo anterior continua vigente.

### `GET /api/resumes/{id}/download` — qualquer sessão, com checagem de dono
**200** com o arquivo original, decifrado no servidor (`Content-Disposition: attachment`,
`Cache-Control: private, no-store`). Permitido ao dono do currículo e a `RECRUITER`/`ADMIN`; outro → **403**.

### `POST /api/me/external-accounts` — `CANDIDATE`
**Body** (`connectExternalAccountSchema`): `{ provider: "GITHUB"|"LINKEDIN"|"LATTES", url? }` (`url` ≤ 300).
No GitHub, `url` pode ser o link do perfil ou só o usuário; sem ele, usa a conta GitHub do login.
Lattes e LinkedIn são só link.
**202**: `{ status: "PENDING" }`. A coleta do GitHub (API pública) roda fora da requisição; o cliente consulta
`GET /api/me/profile`. Falha do provedor nunca vira 5xx: vira `status: "UNAVAILABLE"` com `unavailableReason`.

### `POST /api/me/external-accounts/{provider}/sync` — `CANDIDATE`
Nova tentativa de coleta. `{provider}` aceita maiúsculas ou minúsculas (`GITHUB`, `LINKEDIN`, `LATTES`);
outro valor → **400**. **202** `{ status: "PENDING" }`.

### `DELETE /api/me/external-accounts/{provider}` — `CANDIDATE`
**204**. O vínculo passa a `DISCONNECTED`.

---

## LGPD — direitos do titular (spec 006)

### `GET /api/me/data-export` — `CANDIDATE`
Art. 18, II. **200**: arquivo `cltech-meus-dados.json` (`Content-Disposition: attachment`,
`Cache-Control: no-store`) com `exportedAt`, `account`, `profile` (decifrado), `externalAccounts`,
`githubProfile`, `resumes` e `applications`.

### `DELETE /api/me/account` — `CANDIDATE`
Art. 18, VI. **Body**: `{ confirmation: "EXCLUIR" }`. Exclui definitivamente conta, perfil, candidaturas
e os arquivos de currículo no storage. **204**. **422 `CONFIRMATION_REQUIRED`**.

---

## Construtor de vagas — RF04

Todas `RECRUITER`/`ADMIN`.

### `GET /api/recruiter/jobs`
**Query** opcional: `arquivadas=1` lista só as vagas arquivadas (sem ela, as arquivadas ficam de fora).
**200**: `{ items: [{ id, title, status, candidateCount, createdAt, archived }] }` — rascunhos, publicadas e encerradas.

### `POST /api/recruiter/jobs`
**Body** (`createJobSchema`, todos obrigatórios): `{ title, description, company, location, workMode,
seniority, technologies: string[], minimumRequirements }`. `workMode` e `seniority` com os mesmos valores
da listagem pública.
**201**: a vaga como `DRAFT`, no formato de `GET /api/recruiter/jobs/{id}`. **400**.

### `GET /api/recruiter/jobs/{id}`
**200**: `{ id, title, description, company, location, workMode, seniority, technologies,
minimumRequirements, status, publishedAt, stages: [{ id, type, order, config, … }], … }` — inclui os campos de
e-mail por etapa e os de reprovação/aprovação da vaga.

### `PATCH /api/recruiter/jobs/{id}`
**Body** (`updateJobSchema`): os campos da criação, todos opcionais, mais os de e-mail da vaga:
`rejectedEmailMode` / `approvedEmailMode` (`DEFAULT`|`TEMPLATE`|`CUSTOM`|`OFF`), `…EmailTemplateId`
(uuid), `…EmailSubject` (≤ 200, sem quebra de linha) e `…EmailBody` (≤ 5000). **200**: a vaga atualizada.
**409 `JOB_LOCKED`**: alterar `technologies` ou `minimumRequirements` de vaga publicada. Os demais
campos, inclusive os e-mails, aceitam edição.

### `PUT /api/recruiter/jobs/{id}/stages`
Substitui o pipeline inteiro, numa transação serializável.
**Body** (`setStagesSchema`): `{ stages: [{ type, config?, emailMode?, emailTemplateId?, emailSubject?, emailBody? }] }`
— a ordem do array é a ordem do pipeline. `type` ∈ `RESUME_ANALYSIS`, `CODE_TEST`, `GITHUB_ANALYSIS`,
`HR_INTERVIEW`, `TECH_INTERVIEW`, `FINAL_OFFER`. Para `CODE_TEST`, `config = { challengeId, languages?,
timeLimitMinutes? }` (prazo de 5 a 240 min, padrão 60; execuções de teste fixas em 20). Para `FINAL_OFFER`,
`config.positions` define quantas posições a vaga tem (padrão 1).
**200**: `{ stages: [{ id, type, order, config }] }`.
**409 `JOB_LOCKED`** · **400** (desafio inexistente ou linguagem fora das do desafio). Array vazio é aceito
(rascunho); só a publicação o recusa.

### `PATCH /api/recruiter/jobs/{id}/stages`
Edita só o e-mail de **uma** etapa, mesmo com a vaga publicada (é só texto).
**Body** (`stageEmailSchema`): `{ stageId (uuid), emailMode?, emailTemplateId?, emailSubject?, emailBody? }`.
**200**: `{ stages: [...] }`.

### `POST /api/recruiter/jobs/{id}/publish`
`DRAFT → PUBLISHED`. Dispara em segundo plano o cálculo da compatibilidade dos candidatos. Sem corpo.
**200**: `{ id, status: "PUBLISHED", publishedAt }`.
**422 `INCOMPLETE_JOB`**, com a lista do que falta:
```json
{ "error": { "code": "INCOMPLETE_JOB", "message": "…", "missing": ["technologies", "minimumRequirements", "stages", "codeTest"] } }
```
`codeTest` = etapa de teste de código sem desafio escolhido. **409 `ALREADY_PUBLISHED`** · **409 `JOB_CLOSED`**.

### `POST /api/recruiter/jobs/{id}/close`
Encerra a vaga publicada. Sem corpo. **200**: `{ id, status: "CLOSED" }`.
**409 `NOT_PUBLISHED`** · **409 `JOB_CLOSED`**.

### `POST /api/recruiter/jobs/{id}/reopen`
Reabre uma vaga encerrada (`CLOSED → PUBLISHED`) e recalcula a compatibilidade em segundo plano. Não mexe nas
candidaturas: quem já foi reprovado no encerramento continua reprovado. Sem corpo. **200**: `{ id, status }`.
**409 `NOT_CLOSED`** · **409 `JOB_ARCHIVED`** (desarquive antes) · **409 `POSITIONS_FILLED`** (todas as posições já
preenchidas; crie uma vaga nova) · **409 `JOB_CHANGED`** (a vaga mudou durante a reabertura).

### `POST /api/recruiter/jobs/{id}/archive` · `DELETE /api/recruiter/jobs/{id}/archive`
`POST` arquiva uma vaga **encerrada** (some da lista padrão, do painel e da visão geral); `DELETE` desarquiva.
Sem corpo. **200**: `{ id, archived: true|false }`. **404** vaga inexistente · **409 `NOT_CLOSED`** (só encerradas
podem ser arquivadas).

### `GET /api/recruiter/jobs/overview`
Visão geral das vagas para a gestão. **Query** (todas opcionais): `status` (`DRAFT`|`PUBLISHED`|`CLOSED`; outro
valor é ignorado), `recrutador` (id), `busca` (texto), `de` e `ate` (datas ISO; data inválida é ignorada).
**200**: `{ summary, jobs, recruiters }`
- `summary`: `{ openJobs, activeCandidates, awaitingDecision, hiresInPeriod, avgDaysToHire }`
- `jobs[]`: `{ id, title, status, recruiter: { id, name }, createdAt, publishedAt, daysOpen, totalCandidates,
  byStage: [{ stageType, count }], approvedCount, rejectedCount, conversionRate, bottleneck: { stageType, count,
  avgHoursWaiting } | null, awaitingDecision, codeTestPending, codeTestSubmitted, lastActivityAt,
  daysSinceActivity, positionsFilled, positionsTotal }`
- `recruiters`: `[{ id, name }]`, para o filtro.
- `stalledDays`: limite de dias do "parado" (`STALLED_CANDIDATE_DAYS`, padrão 7).

---

## Catálogo de desafios — RF05 (spec 005)

Leitura por `RECRUITER`/`ADMIN`; escrita só `ADMIN`. Casos ocultos **nunca** saem em nenhuma resposta.

### `GET /api/recruiter/challenges`
**200**: `{ items: [ChallengePublicView] }`.

### `GET /api/recruiter/challenges/{id}`
**200**: `ChallengePublicView` = `{ id, title, statement, languages, difficulty, timeLimitSeconds, visibleCases: [{ input, expectedOutput }], hiddenCaseCount }`.

### `POST /api/recruiter/challenges` — só `ADMIN`
**Body** (`createChallengeSchema`): `{ title, statement, languages: ("python"|"javascript"|"typescript"|"java"|"cpp"|"go")[],
difficulty: "EASY"|"MID"|"HARD", timeLimitSeconds? (1–10, padrão 10), testCases: [{ input, expectedOutput, hidden }] }` —
ao menos um caso visível. **201**: `ChallengePublicView`.

### `PATCH /api/recruiter/challenges/{id}` — só `ADMIN`
**Body** (`updateChallengeSchema`): os mesmos campos, opcionais. **200**: `ChallengePublicView`.
**409 `CHALLENGE_IN_USE`**: desafio já usado por uma vaga — casos, linguagens e tempo não mudam (cadastrar um novo).

---

## Teste de código do candidato — RF05 (spec 005)

Todas `CANDIDATE`, sobre a própria candidatura. O prazo é contado pelo relógio do servidor desde a
primeira abertura; consultas depois do prazo submetem o último rascunho automaticamente. Corpo das rotas
de escrita (`saveDraftSchema`): `{ language, sourceCode }` (código ≤ 100 mil caracteres, cifrado em repouso).

### `GET /api/me/code-tests`
**200**: `{ items: [{ applicationId, job: { id, title, company }, challengeTitle, difficulty, languages,
timeLimitMinutes, state: "NOT_CONFIGURED"|"NOT_STARTED"|"IN_PROGRESS"|"SUBMITTED" }] }`.

### `GET /api/me/applications/{id}/code-test`
Abre ou retoma o desafio; na primeira abertura cria o rascunho e grava o início.
**200**: `CandidateChallengeView`:
```json
{
  "applicationId": "…", "job": { "id": "…", "title": "…", "company": "…" },
  "challenge": { "...": "ChallengePublicView" },
  "allowedLanguages": ["python"], "timeLimitMinutes": 60,
  "startedAt": "…", "deadline": "…", "serverNow": "…",
  "draft": { "language": "python", "sourceCode": "…", "savedAt": "…" },
  "testRunCount": 3, "maxTestRuns": 20, "remainingRuns": 17,
  "submission": null
}
```
`submission`, quando existe: `{ status: "GRADING"|"GRADED"|"FAILED", submittedAt, submittedBy: "CANDIDATE"|"TIME_EXPIRED" }` — sem nota.
**422 `NOT_AVAILABLE_YET`** · **422 `CODE_TEST_NOT_CONFIGURED`**.

### `PUT /api/me/applications/{id}/code-test/draft`
Autosave. **200**: `CandidateChallengeView`. **409 `ALREADY_SUBMITTED`** · **409 `TIME_EXPIRED`**.

### `POST /api/me/applications/{id}/code-test/run`
Salva o código e executa contra os **casos visíveis**.
**200**: `{ results: [{ index, input, expectedOutput, actualOutput, outcome: "PASSED"|"FAILED"|"TIME_LIMIT"|"COMPILE_ERROR"|"RUNTIME_ERROR", diagnostics }], testRunCount, remainingRuns }`.
**422 `TEST_RUNS_EXHAUSTED`** (submeter continua possível) · **409 `RUN_IN_PROGRESS`** ·
**503 `SANDBOX_UNAVAILABLE`** (não consome execução e o código fica salvo) · **409 `ALREADY_SUBMITTED`/`TIME_EXPIRED`**.

### `POST /api/me/applications/{id}/code-test/submit`
Submissão final, **única** (RN006). Grava a submissão e dispara a correção em segundo plano contra todos os
casos, inclusive os ocultos. Falha técnica do sandbox é reprocessada uma vez; persistindo, fica `FAILED`.
**200**: `CandidateChallengeView` com `submission.status: "GRADING"`. **409 `ALREADY_SUBMITTED`** · **409 `TIME_EXPIRED`**.

---

## Painel e análise — RF07, RF08, RF09

Todas `RECRUITER`/`ADMIN`.

### `GET /api/recruiter/dashboard`
**Query**: `jobId?` — sem ele, agrega todas as vagas; `de?` e `ate?` (datas ISO; inválida é ignorada) recortam por data de
publicação **só** o campo `timeToOffer`. A tela de visão geral usa `?jobId=` para o tempo por etapa de uma vaga.
**200**:
```json
{
  "jobs": [{ "id": "…", "title": "…", "status": "PUBLISHED",
             "candidatesByStage": [{ "stageType": "RESUME_ANALYSIS", "count": 12 }] }],
  "funnel": {
    "avgTimePerStageHours": [{ "stageType": "RESUME_ANALYSIS", "hours": 4.2 }],
    "advanceRatePerStage": [{ "stageType": "RESUME_ANALYSIS", "rate": 0.65 }],
    "bottleneckStageType": "TECH_INTERVIEW"
  },
  "timeToOffer": { "avgDays": 18.5, "jobsCounted": 3, "baselineDays": 45, "baselineLabel": "Referência de mercado", "reductionPct": 59 },
  "stalledDays": 7,
  "stalledCandidates": [{ "applicationId": "…", "candidateName": "…", "jobId": "…", "jobTitle": "…",
                          "stageType": "HR_INTERVIEW", "days": 9, "waitingOn": "RECRUITER" }]
}
```
- `timeToOffer` (spec 010): média de dias entre a publicação e a primeira candidatura que entra na Proposta Final (ou é
  aprovada, se a vaga não tem essa etapa). `baselineDays` e `reductionPct` são `null` sem `HIRING_BASELINE_DAYS`;
  `avgDays` é `null` se nenhuma vaga chegou lá.
- `stalledCandidates`: candidaturas em andamento, em vaga publicada, na mesma etapa há mais de `stalledDays` dias.
  `waitingOn` é `CANDIDATE` quando o teste de código ainda está no prazo (ou nem foi aberto), senão `RECRUITER`.

`candidatesByStage` conta só candidaturas em andamento. Sem vagas → **200** com `jobs: []`.

### `GET /api/recruiter/jobs/{id}/applications`
**200**: `{ items: [{ id, candidateName, currentStageType, status, matchScore }] }`.

### `GET /api/recruiter/applications/{id}`
**200**:
```json
{
  "id": "…",
  "candidate": { "name": "…", "email": "…" },
  "professionalProfile": { "...": "mesmo formato de details em GET /api/me/profile" },
  "job": { "id": "…", "title": "…" },
  "currentStage": { "type": "TECH_INTERVIEW", "order": 4 },
  "status": "IN_PROGRESS",
  "evaluations": [
    { "type": "RESUME_MATCH", "score": 72, "justification": { "matched": ["React"], "missing": ["Docker"] } },
    { "type": "CODE_TEST", "score": 80, "justification": { "language": "python", "passed": 4, "total": 5, "compileError": false, "cases": [] } }
  ],
  "externalAccounts": [{ "provider": "GITHUB", "status": "CONNECTED" }],
  "resume": { "id": "…", "originalFilename": "cv.pdf" },
  "codeTest": { "status": "COMPLETED", "...": "ver abaixo" }
}
```
`codeTest.status`: `NOT_APPLICABLE` (vaga sem a etapa) · `NOT_STARTED` (`challengeTitle`) · `IN_PROGRESS`
(`challengeTitle`, `startedAt`, `deadline`) · `GRADING`/`FAILED` (`challengeTitle`, `submittedAt`, `submittedBy`,
`language`) · `COMPLETED` (os anteriores + `score`, `passed`, `total`, `cases: [{ index, hidden, outcome }]`,
`timeSpentSeconds`, `sourceCode`). Os casos ocultos aparecem só por índice e resultado.

### `POST /api/recruiter/applications/{id}/decision`
**Body** (`recordDecisionSchema`): `{ decision: "ADVANCE"|"REJECT", meeting?, rejection? }`
- `meeting` = `{ scheduledAt (ISO 8601, no futuro), url (https://…, ≤ 500) }` — **obrigatório** ao avançar
  para uma etapa de entrevista (`HR_INTERVIEW`/`TECH_INTERVIEW`); sem ele → 400.
- `rejection` = `{ reason, feedback? (≤ 1000) }` — **obrigatório** em `REJECT`. `reason` ∈ `TECHNICAL_SKILLS`,
  `CODE_TEST_SCORE`, `INTERVIEW_PERFORMANCE`, `REQUIREMENTS_NOT_MET`, `NO_RESPONSE`, `OTHER`. O `feedback` vai
  no e-mail ao candidato.

**200**: `{ currentStage: { type, order }, status: "IN_PROGRESS"|"APPROVED"|"REJECTED" }`. `ADVANCE` na última
etapa aprova; a vaga fecha quando todas as posições (`config.positions`) forem preenchidas, e quem ainda estava em
andamento é reprovado com motivo `POSITION_FILLED` (motivo de sistema, não aceito no corpo). Grava o histórico com
quem decidiu e dispara o e-mail ao candidato (RN005). **Nenhum score é aceito**: a rota não tem onde gravá-lo (RN003).
**409 `APPLICATION_CLOSED`** · **409 `JOB_CLOSED`** · **400**.

### `POST /api/recruiter/jobs/{id}/applications/bulk-decision`
Decisão em lote numa vaga (spec 009).
**Body** (`bulkDecisionSchema`): `{ applicationIds: uuid[] (1–20), decision: "ADVANCE"|"REJECT", rejection? }` —
`rejection` obrigatório em `REJECT`, como acima. **Avançar em lote para uma etapa de entrevista é recusado (400)**:
a reunião é individual.
**200**: `{ done: [{ id, name }], skipped: [{ id, name }], failed: [{ id, name, message }] }` — `skipped` são
candidaturas já decididas; `failed`, as que deram erro ou não pertencem à vaga. Um item com erro não derruba o lote.

### `GET /api/recruiter/applications/{id}/interview-evaluation`
Fichas de entrevista da candidatura, agrupadas por etapa (spec 009).
**200**: `{ stages: [...] }` com, por etapa de entrevista, as fichas (`scores`, `average`, `comment`,
`recommendation`, avaliador) e a média por critério.

### `PUT /api/recruiter/applications/{id}/interview-evaluation`
Cria ou atualiza a ficha **do usuário logado** na etapa atual.
**Body** (`interviewEvaluationSchema`): `{ scores: { [critério]: inteiro 1–5 }, comment? (≤ 2000), recommendation:
"ADVANCE"|"UNSURE"|"REJECT" }`. As chaves de `scores` precisam ser exatamente os critérios da etapa
([`src/lib/interviewCriteria.ts`](../src/lib/interviewCriteria.ts)); fora disso → 400.
**200**: `{ stages: [...] }` atualizado. **409 `STAGE_CLOSED`** · **409 `NOT_INTERVIEW_STAGE`** · **404**.

### `GET /api/recruiter/candidates`
**Query** (`candidateSearchQuerySchema`): `q` (obrigatório) — nome, e-mail ou tecnologia; vazio → **400**.
**200**: `{ items: [{ candidateId, name, email, applications: [{ jobId, jobTitle, score, status }] }] }`. Agrupado
por candidato (um por e-mail, RN007); `score` pode ser `null`; nenhum resultado → **200** com `items: []`.

---

## Biblioteca de modelos de e-mail — spec 008

`RECRUITER`/`ADMIN`; qualquer recrutador lê e cria (é conteúdo do processo, não catálogo restrito).

### `GET /api/recruiter/email-templates`
**200**: `{ items: [{ id, name, subject, body, defaultFor, createdAt, updatedAt }] }`, por nome. `defaultFor` marca o
modelo padrão de cada momento do processo (semeado pela migration); é `null` nos modelos criados pelo RH.

### `POST /api/recruiter/email-templates`
**Body** (`emailTemplateSchema`): `{ name (≤ 100), subject (≤ 200, sem quebra de linha), body (≤ 5000) }`, todos obrigatórios.
**201**: o modelo. **400**.

### `PATCH /api/recruiter/email-templates/{id}`
**Body** (`updateEmailTemplateSchema`): os mesmos campos, opcionais. **200**: o modelo. **404**.

### `DELETE /api/recruiter/email-templates/{id}`
**204**. Vagas e etapas que usavam o modelo voltam ao padrão do momento, na mesma transação.
**409 `TEMPLATE_IS_DEFAULT`**: modelo padrão não se exclui (edite o texto). **404**.

---

## Rotas internas (cron)

Duas rotas, ambas protegidas por `CRON_SECRET` do mesmo jeito (abaixo) e agendadas em [`vercel.json`](../vercel.json),
uma vez por dia cada (limite do plano Hobby):

| Rota | Agenda (UTC) |
|---|---|
| `/api/internal/code-tests/expire` | `0 6 * * *` |
| `/api/internal/recruiter-digest` | `0 11 * * *` (por volta das 8h de Brasília) |

### `GET|POST /api/internal/code-tests/expire`
Varredura periódica que submete os rascunhos de teste de código com prazo vencido de quem não voltou à tela
(RF05-A1). **Não é chamada por navegador**: o agendador da Vercel (`crons` em [`vercel.json`](../vercel.json),
`0 6 * * *`, uma vez por dia, o limite do plano Hobby) faz um `GET`; `POST` é aceito para chamada manual.

**Autenticação por `CRON_SECRET`**: a rota exige o cabeçalho `Authorization: Bearer <CRON_SECRET>`. O segredo é
uma variável de ambiente, definida no `.env` (local) ou nas *Environment Variables* da Vercel; **o valor nunca
fica no repositório nem nesta documentação**. Na Vercel, quando `CRON_SECRET` existe, o próprio cron já envia o
cabeçalho. A comparação é em tempo constante (`timingSafeEqual`, [`src/server/cron-auth.ts`](../src/server/cron-auth.ts)).
Se a variável **não** estiver definida, a rota fica desligada e responde sempre `401`.

**200**: `{ expired: <quantidade de rascunhos submetidos> }` · **401 `UNAUTHENTICATED`**: segredo ausente ou errado.

Exemplo local (troque o marcador pelo valor do seu `.env`; não o cole em documento nem em chat):
```powershell
curl -X POST http://localhost:3000/api/internal/code-tests/expire -H "Authorization: Bearer <valor do CRON_SECRET>"
```

---

### `GET|POST /api/internal/recruiter-digest`
Resumo diário (spec 010): manda **um e-mail por recrutador** (o criador da vaga) com os candidatos parados que esperam
por ele, agrupados por vaga. Quem espera o candidato fica de fora e quem não tem nada parado não recebe e-mail. Sem
SMTP configurado, a rota responde normalmente e nada é enviado. Mesma autenticação por `CRON_SECRET`.
**200**: `{ recruiters: <destinatários>, candidates: <candidatos parados listados> }` · **401 `UNAUTHENTICATED`**.

---

## Índice rápido das rotas

| Método e caminho | Papel |
|---|---|
| `POST /api/auth/register` | público |
| `GET\|POST /api/auth/[...nextauth]` | público (Auth.js) |
| `GET /api/auth/post-login` | público |
| `POST /api/auth/password/forgot` · `POST /api/auth/password/reset` | público |
| `GET /api/jobs` · `GET /api/jobs/{id}` | público |
| `POST /api/jobs/{id}/apply` | `CANDIDATE` |
| `GET /api/resumes/{id}/download` | sessão (dono ou recrutador) |
| `GET\|PATCH /api/me/profile` · `POST /api/me/resume` · `POST /api/me/password` | `CANDIDATE` |
| `GET /api/me/applications` · `GET /api/me/code-tests` | `CANDIDATE` |
| `POST /api/me/external-accounts` · `POST …/{provider}/sync` · `DELETE …/{provider}` | `CANDIDATE` |
| `GET /api/me/data-export` · `DELETE /api/me/account` | `CANDIDATE` |
| `GET …/applications/{id}/code-test` · `PUT …/draft` · `POST …/run` · `POST …/submit` | `CANDIDATE` |
| `GET\|POST /api/recruiter/jobs` · `GET /api/recruiter/jobs/overview` | recrutador/admin |
| `GET\|PATCH /api/recruiter/jobs/{id}` · `PUT\|PATCH …/stages` · `POST …/publish` · `POST …/close` · `POST …/reopen` · `POST\|DELETE …/archive` | recrutador/admin |
| `GET …/jobs/{id}/applications` · `POST …/applications/bulk-decision` | recrutador/admin |
| `GET /api/recruiter/applications/{id}` · `POST …/decision` · `GET\|PUT …/interview-evaluation` | recrutador/admin |
| `GET /api/recruiter/dashboard` · `GET /api/recruiter/candidates` | recrutador/admin |
| `GET /api/recruiter/challenges` · `GET …/{id}` | recrutador/admin |
| `POST /api/recruiter/challenges` · `PATCH …/{id}` | só `ADMIN` |
| `GET\|POST /api/recruiter/email-templates` · `PATCH\|DELETE …/{id}` | recrutador/admin |
| `GET\|POST /api/internal/code-tests/expire` | `CRON_SECRET` |
| `GET\|POST /api/internal/recruiter-digest` | `CRON_SECRET` |

## O que não existe, de propósito

- Nenhuma rota escreve ou altera `Evaluation` ou `JobMatch` (RN003).
- Nenhuma rota devolve o conteúdo dos casos de teste ocultos.
- Não há API pública para terceiros: todas as rotas servem à própria interface web.
