# Matriz de rastreabilidade — CLTech

**Entrega**: Sprint 3 (30/11/2026) · **Atualizada em**: 20/11/2026 · **Fonte dos requisitos**:
`docs/entregas/CLTech - ERS v2.0.docx` · **Base do código**: branch `main` (após o PR #30)

A matriz liga cada **problema** da 3aq a um **objetivo**, o objetivo aos **requisitos** do ERS
(RF, RNF, RN), cada requisito ao **código** que o implementa e ao **teste ou evidência** que o
verifica. Testes de integração ficam em `tests/integration/` e de unidade em `tests/unit/`
(Vitest); os ponta a ponta em `tests/e2e/` (Playwright, 360 px e 1280 px). O CI
(`.github/workflows/ci.yml`) roda lint, tipos, build, unidade, integração e E2E em todo PR.

**Legenda**: ✅ implementado e verificado por teste automatizado · 🟡 implementado, verificação
parcial ou dependente de serviço externo · ❌ não implementado (motivo na linha)

---

## 1. Problema → objetivo

Problemas tirados da introdução do ERS e da proposta da demanda
(`docs/entregas/PROPOSTA_INICIAL_DEMANDA.pdf`).

| # | Problema da 3aq | Objetivo | Requisitos que respondem |
|---|---|---|---|
| P1 | Triagem de currículos manual e demorada | O1 — Triar automaticamente todo currículo antes do RH | RF02, RF03, RN001, RN002, RN003 |
| P2 | Desenvolvedores seniores corrigindo testes de código à mão | O2 — Aplicar e corrigir o teste de código sem pessoa | RF04, RF05, RF06, RN006, RNF06 |
| P3 | Dados de candidatos espalhados em e-mails e pastas | O3 — Centralizar candidatos, vagas e histórico | RF01, RF07, RF09, RN007 |
| P4 | Avaliação sem padrão ("cada avaliador tem uma opinião") | O4 — Critério igual para todos, nota da máquina imutável, ficha padrão | RN003, RF08 (ficha de entrevista e motivo de reprovação, spec 009) |
| P5 | Candidato sem retorno sobre o processo | O5 — Avisar o candidato em cada mudança de etapa | RN005, RF03 ("Minhas candidaturas") |
| P6 | Dados pessoais exigem cuidado legal (LGPD) | O6 — Proteger e restringir dados; garantir direitos do titular | RNF01, RNF05, RN004 |
| P7 | Contratação lenta (meta: −50% do anúncio à proposta) | O7 — Medir e reduzir o tempo do funil | RF07 (métricas, meta de tempo e candidatos parados, spec 010, PR #31) |
| P8 | Plataforma precisa ser usada por qualquer pessoa, no navegador | O8 — Web responsiva, rápida e no ar | RNF02, RNF03, RNF04 |

## 2. Requisitos funcionais

| Req. | Objetivo | Spec | Implementação | Teste / evidência | Status |
|---|---|---|---|---|---|
| RF01 — Autenticação e cadastro (senha, GitHub, LinkedIn; recuperação e troca de senha) | O3 | 001 US1; PRs #7, #9, #13, #15 | `src/server/auth/*`, `src/app/(auth)/*`, `src/app/api/auth/*`, `src/app/api/me/password/route.ts` | `auth.test.ts`, `oauth-login.test.ts`, `oauth-avatar.test.ts`, `password-reset.test.ts`, `session-orphan.test.ts`, `security-hardening.test.ts`; E2E `auth.spec.ts`, `login.spec.ts`, `password-reset.spec.ts` | ✅ |
| RF02 — Perfil do candidato (dados, perfil profissional, GitHub, links, currículo) | O1, O3 | 001 US2; 007 | `src/server/candidates/{profile,profile-details,resume,resume-parse,external-accounts}.ts`, `src/server/integrations/github.ts`, `src/app/(candidate)/perfil/*` | `resume-upload.test.ts`, `resume-access.test.ts`, `profile-details.test.ts`, `external-accounts.test.ts`; unidade `resume-parse.test.ts`, `profile-form.test.ts`, `external-profiles.test.ts`; E2E `profile.spec.ts` | ✅ — extração de PDF real sem teste automatizado (o PDF de teste não tem texto) |
| RF03 — Busca e candidatura a vagas, com compatibilidade | O1, O5 | 001 US3; 002 US1; 004 US1–US3 | `src/server/jobs/{list,detail}.ts`, `src/server/applications/{apply,list}.ts`, `src/server/matching/recompute.ts`, `src/app/(public)/vagas/*`, `src/app/(candidate)/candidaturas/*`, `src/lib/jobPosting.ts` | `application-race.test.ts`, `evaluation-on-apply.test.ts`, `matching-recompute.test.ts`; unidade `job-posting.test.ts`; E2E `application.spec.ts`, `job-match.spec.ts`, `my-applications.spec.ts`, `error-codes.spec.ts` | ✅ |
| RF04 — Pipeline da vaga (etapas, teste de código, modelo de e-mail por etapa, encerrar vaga) | O2 | 002 US2; 005 US1; spec 008 (e-mail, sem pasta em `specs/`) | `src/server/jobs/{builder,closeStragglers}.ts`, `src/components/recruiter/JobBuilder.tsx`, `src/lib/processStages.ts`, `src/app/api/recruiter/jobs/[id]/{publish,stages,close}/route.ts` | `job-publish.test.ts`, `job-lock.test.ts`, `job-close-on-approval.test.ts`, `stage-email-template.test.ts`; E2E `job-builder.spec.ts` | ✅ |
| RF05 — Teste de código (editor, autosave, até 20 execuções, prazo) | O2 | 005 US2, US4 | `src/server/code-test/{session,challenges}.ts`, `src/app/api/me/applications/[id]/code-test/*`, `src/app/(candidate)/desafios/*`, `src/app/(recruiter)/recrutamento/desafios/*`, `src/lib/codeTest.ts` | `code-test.test.ts` (acesso, execuções, submissão única, tempo esgotado) com sandbox falso; unidade `local-sandbox.test.ts`; E2E `error-codes.spec.ts` | 🟡 testes automáticos usam sandbox falso; a execução real depende do Judge0 público (`ce.judge0.com`), sem teste automatizado contra ele |
| RF06 — Correção automática e relatório | O2, O4 | 005 US3 | `src/server/code-test/{grading,report}.ts`, `src/server/sandbox/index.ts` | `code-test.test.ts` (casos ocultos, retentativa única) | 🟡 idem RF05 |
| RF07 — Painel e visão geral das vagas (funil, tempo médio, taxa de avanço, gargalo; meta de tempo do anúncio à proposta, candidatos parados, tempo por etapa, resumo diário por e-mail) | O3, O7 | 002 US3; 004 US4; 010; PRs #11 e #31 | `src/server/jobs/{dashboard,overview,metrics,stalled,digest}.ts`, `src/lib/velocity.ts`, `src/server/email/templates/recruiter-digest.ts`, `src/app/api/internal/recruiter-digest/route.ts` (cron diário em `vercel.json`), `src/app/(recruiter)/recrutamento/page.tsx`, `src/app/(recruiter)/recrutamento/vagas/visao-geral/*` | `jobs-overview.test.ts`, `velocidade-indicadores.test.ts` e `recruiter-digest.test.ts` (integração), `velocidade-indicadores.test.ts` e `recruiter-digest-email.test.ts` (unidade); E2E `velocidade-indicadores.spec.ts`; E2E `dashboard.spec.ts`, `jobs-overview.spec.ts` | ✅ métricas calculadas, sem texto de IA (D4). Do FR-1008, o estudo de esforço da equipe ainda não tem medições (`docs/entregas/linha-de-base.md`) |
| RF08 — Análise do candidato (relatório, decisão, ficha de entrevista, motivo de reprovação, lote) | O4 | 002 US4; 004 US5; 009 | `src/server/applications/{detail,decision,bulk-decision,interview-evaluation,stage-analysis}.ts`, `src/lib/interviewCriteria.ts`, `src/app/(recruiter)/recrutamento/vagas/[id]/candidaturas/*` | `evaluation-decision-immutable.test.ts`, `avaliacao-rh.test.ts`; unidade `interview-criteria.test.ts`; E2E `application-detail.spec.ts`, `avaliacao-rh.spec.ts` | ✅ (FR-909 da 009, fichas no export LGPD: ❌ espera o orientador) |
| RF09 — Busca e histórico de candidatos | O3 | 002 US5; 004 US6 | `src/server/candidates/search.ts`, `src/app/(recruiter)/recrutamento/candidatos/*` | E2E `candidate-search.spec.ts` | 🟡 busca e histórico ✅; "Convidar para nova vaga" só abre a lista de vagas, não envia convite |

## 3. Requisitos não funcionais

| Req. | Objetivo | Implementação | Teste / evidência | Status |
|---|---|---|---|---|
| RNF01 — HTTPS, AES-256 em repouso, senha com hash | O6 | `src/server/crypto.ts`, `src/server/auth/password.ts` (Argon2id, `@node-rs/argon2`), `next.config.ts` (HSTS e cabeçalhos), `src/middleware.ts` + `src/lib/csp.ts` (CSP), `src/server/auth/rate-limit.ts` | `lgpd-encryption.test.ts` (lê as colunas por SQL cru), `security-hardening.test.ts`, unidade `security-hardening.test.ts`; HTTPS conferido no navegador (`docs/deploy-vercel.md`, checklist) | ✅ |
| RNF02 — Disponibilidade 95% em horário comercial | O8 | Vercel + Supabase (planos grátis); rollback em `docs/incidente.md` | `.github/workflows/smoke-producao.yml` (após cada deploy e a cada 6 h) | 🟡 o smoke detecta queda, mas não mede a porcentagem de disponibilidade |
| RNF03 — Consulta ≤ 3 s com 50 usuários; correção ≤ 5 min | O8 | Compatibilidade gravada em `JobMatch` e só calculada quando falta (`computeMissingMatches`); correção assíncrona | `matching-recompute.test.ts` | 🟡 sem teste de carga com 50 usuários |
| RNF04 — Responsivo 360–1280 px, WCAG A, carga < 2 s | O8 | `src/components/ui/*`, `src/components/layout/*`, tema escuro, fontes locais (`src/app/fonts`) | Toda a suíte E2E roda em 360 e 1280 px (`playwright.config.ts`) | 🟡 sem auditoria Lighthouse registrada e sem teste com leitor de tela |
| RNF05 — LGPD (cifra seletiva, acesso por papel, exportar e excluir) | O6 | `src/server/candidates/privacy.ts`, `src/app/api/me/{data-export,account}/route.ts`, `src/app/(public)/privacidade/page.tsx`, `src/lib/errors.ts` (log sem dado pessoal); todas as tabelas têm RLS ligado por migration; tabelas novas são checadas pelo CI | `lgpd-encryption.test.ts`, `lgpd-access.test.ts`, `lgpd-rights.test.ts`, `resume-access.test.ts`; CI checa RLS em tabela nova (`scripts/check-migrations.ts`, `check-migrations.test.ts`) | ✅ prazo de guarda (spec 012): ❌ só proposta |
| RNF06 — Sandbox isolado, sem rede, ≤ 10 s | O2 | `src/server/sandbox/index.ts` (Judge0, limites de tempo e memória) | `code-test.test.ts` com sandbox falso | 🟡 isolamento é o do Judge0 público, serviço de terceiro; CT-RNF06 não foi executado contra ele |

## 4. Regras de negócio

| Regra | Objetivo | Implementação | Teste / evidência | Status |
|---|---|---|---|---|
| RN001 — Toda candidatura passa pela triagem automática | O1 | `applyToJob` grava `Evaluation(RESUME_MATCH)` na mesma transação (`src/server/applications/apply.ts`, `src/server/matching/score.ts`) | `evaluation-on-apply.test.ts`, `matching-score.test.ts` | ✅ motor em TypeScript, sem LLM (D11) |
| RN002 — Vaga só publica com stack, requisitos e etapas | O1 | `publishJob` em `src/server/jobs/builder.ts` | `job-publish.test.ts` | ✅ |
| RN003 — Nota da máquina imutável | O4 | Trigger `evaluation_immutable` (migration `20260912000001`): `Evaluation` é imutável; `JobMatch` é recalculado quando a vaga ou o perfil mudam | `evaluation-immutable.test.ts`, `evaluation-decision-immutable.test.ts`, `matching-recompute.test.ts` | ✅ |
| RN004 — Dados sensíveis só para Recrutador/Admin | O6 | `requireRole` relê o papel no banco; `requirePageRole` nas páginas | `lgpd-access.test.ts` (varre as rotas em disco), `resume-access.test.ts`, `session-orphan.test.ts` | ✅ |
| RN005 — Feedback por e-mail ao candidato | O5 | `src/server/email/{mailer,notify,library,resolve}.ts`, `src/server/email/templates/*`, `src/lib/emailMoments.ts`, biblioteca em `/recrutamento/modelos-de-email` | `email-notifications.test.ts`, `email-resolve.test.ts`, `stage-email-template.test.ts`; unidade `email-template.test.ts`, `email-moments.test.ts`, `mailer-retry.test.ts`; E2E `email-templates.spec.ts` | ✅ PRs #12 e #23; em produção, a entrega depende do SMTP configurado e, sem domínio próprio, pode cair no spam |
| RN006 — Tentativa única no teste de código | O2 | `@@unique([applicationId, challengeId])` em `CodeSubmission` | `code-test.test.ts` ("submissão única") | ✅ |
| RN007 — Um perfil por e-mail | O3 | `User.email @unique`, e-mail normalizado | `auth.test.ts` | ✅ |

## 5. Casos de teste de RNF do ERS

| Caso | Como executar | Situação |
|---|---|---|
| CT-RNF01 | `pnpm test -- lgpd-encryption`; cadeado HTTPS no navegador | Automatizado (cifra) + manual (HTTPS) |
| CT-RNF02 | Monitor de uptime no horário comercial | Parcial — `smoke-producao.yml` a cada 6 h, sem relatório de porcentagem |
| CT-RNF03 | Teste de carga (ex.: k6) com 50 usuários em `/vagas` e `/recrutamento` | Não executado |
| CT-RNF04 | `pnpm test:e2e` (360/1280 px) + Lighthouse | E2E automatizado; Lighthouse e leitor de tela não executados |
| CT-RNF05 | `pnpm test -- lgpd` | Automatizado (três passos) |
| CT-RNF06 | Submeter código com acesso à rede e laço infinito no Judge0 | Não executado contra o Judge0 público |

## 6. Esteira e operação (evidências de apoio)

| O que garante | Onde |
|---|---|
| Lint, tipos, build, testes e E2E em todo PR; schema igual às migrations; migration nova com RLS e sem DDL destrutivo | `.github/workflows/ci.yml`, `scripts/check-migrations.ts` |
| Migrations aplicadas no deploy de produção | `scripts/migrate-production.mjs`, `tests/unit/migration-url.test.ts` |
| Smoke de produção após deploy e a cada 6 h | `.github/workflows/smoke-producao.yml` |
| Backup semanal cifrado do banco e dos currículos | `.github/workflows/backup-banco.yml`, `docs/incidente.md` |

## 7. O que não foi implementado e por quê

| Item | Origem | Motivo |
|---|---|---|
| Estudo de esforço da equipe (FR-1008, parte 2) | spec 010 | Protocolo pronto em `docs/entregas/linha-de-base.md`; as medições com duas pessoas não foram feitas. A referência de mercado (45 dias) está pronta |
| Desistir da candidatura, avisos no sistema, revisão humana (LGPD art. 20) | spec 011 | Spec em rascunho; depende de confirmação do orientador (D6 da 011) |
| Prazo de guarda e exclusão automática | spec 012 | Prazos ainda são proposta; esperam equipe e orientador |
| Fichas de entrevista no export LGPD | 009 FR-909 | Espera o OK do orientador |
| "Insights gerados por IA" no painel | ERS v1.0, RF07 | Trocado por métricas calculadas (D4): custo de LLM e resultado não verificável |
| Serviço Python separado para a IA | Demanda / D11 | Mesmo algoritmo em TypeScript dentro do Next.js, com um deploy a menos |
| Coleta de dados do LinkedIn e do Lattes | ERS v1.0, RF02 | As duas fontes não têm API pública de coleta (D9) |
| Convite por e-mail para nova vaga | RF09 | O botão só abre a lista de vagas |
| Teste de carga, Lighthouse, leitor de tela, CT-RNF06 real | CT-RNF03, 04, 06 | Não executados até 20/11 |
