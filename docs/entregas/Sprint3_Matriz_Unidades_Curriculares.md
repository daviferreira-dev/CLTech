# Matriz de rastreabilidade final: unidades curriculares

**Projeto:** CLTech, plataforma de seleção de talentos da 3aq Tecnologia
**Curso:** Análise e Desenvolvimento de Sistemas (Projeto Integrador II)
**Entrega:** Sprint 3, revisada em 30/11/2026
**Base:** `main` depois do PR #41

## O que este documento faz

Na Sprint 1 a equipe escreveu como cada unidade curricular se ligava ao projeto. Esse texto está no cartão "S1 · 11" do Trello e no PDF *CLTech - Relação com as Disciplinas*, e descreve o que ainda estava **planejado**. Esta versão final mostra o que foi **feito**: onde cada conteúdo aparece no código e qual evidência comprova.

Quando o plano mudou, a coluna "Mudança em relação à Sprint 1" registra a mudança e o motivo. A matriz de requisitos (RF, RNF e RN ligados a código e testes) fica em [`docs/rastreabilidade.md`](../rastreabilidade.md).

**Convenções:**
- `S/` = `src/server/`
- `A/` = `src/app/`
- `L/` = `src/lib/`
- `C/` = `src/components/`
- `TI/` = `tests/integration/`
- `TU/` = `tests/unit/`
- `TE/` = `tests/e2e/`

## Resumo

| Unidade curricular | Aplicação principal no CLTech | Situação |
|---|---|---|
| Engenharia de Software | ERS v2.1, especificações por funcionalidade, rastreabilidade, testes e CI | Aplicada |
| Banco de Dados | Modelo relacional no Postgres, 16 migrations, RLS, índices, criptografia de dados pessoais | Aplicada |
| Linguagem de Programação | TypeScript de ponta a ponta; código do candidato executado em 6 linguagens | Aplicada, com mudança (sem Python) |
| Desenvolvimento Back-End | API REST no Next.js, autenticação por perfil, OAuth, e-mail, correção de código | Aplicada |
| Front-End | Duas áreas (candidato e recrutador), responsivas e acessíveis | Aplicada |
| Frameworks de Front-End (React) | Componentes React 19, construtor de vaga, editor do desafio, estado do processo | Aplicada |
| Redes | HTTPS, CSP, APIs externas, limite de tentativas, sandbox isolado | Aplicada, com mudança (sem WebSocket) |
| Computação em Nuvem | Vercel (região São Paulo), Supabase, cron, smoke e backup automáticos | Aplicada, com mudança (custo zero) |
| Ciência de Dados | Compatibilidade candidato × vaga, indicadores de tempo e funil, decisão humana | Aplicada, com mudança (sem NLP) |
| Automação Industrial | Pipeline de etapas como linha de produção, CI/CD, e-mails automáticos | Aplicada como analogia |

## Matriz detalhada

### 1. Engenharia de Software

| Conteúdo da disciplina | O que foi aplicado | Onde está | Evidência |
|---|---|---|---|
| Especificação de requisitos | ERS com RF, RNF e RN. As versões 2.0 e 2.1 registram o que mudou desde a 1.1 | `docs/entregas/CLTech - ERS v2.1.pdf`, `docs/entregas/Sprint3_ERS_mudancas.md` | PR #34 |
| Gestão de escopo | Backlog final com prioridade e o que ficou fora; limitações declaradas | `docs/entregas/Sprint3_Backlog_Final.md`, `docs/entregas/Sprint3_Limitacoes_e_Evolucao.md` | PR #34 |
| Especificação por funcionalidade | Uma spec, um plano e uma lista de tarefas por funcionalidade (001 a 012) | `specs/` | Pastas versionadas na `main` |
| Rastreabilidade | Requisito → código → teste | `docs/rastreabilidade.md` | PR #34 e esta matriz |
| Modelagem UML | DER, classes, casos de uso, sequência, atividade, estados e arquitetura | `docs/diagramas/` (16 diagramas) | PR #38 |
| Qualidade e testes | Testes unitários, de integração e ponta a ponta | `tests/` | CI da `main`: 443 Vitest e 124 E2E aprovados ([run](https://github.com/daviferreira-dev/CLTech/actions/runs/46460732471)); `docs/entregas/Sprint3_Relatorio_Testes.md` |
| Manutenibilidade (SOLID, aberto/fechado) | Regras de negócio em `S/`, separadas das telas; sandbox e armazenamento trocáveis por variável de ambiente | `S/sandbox/index.ts`, `S/storage.ts` | PR #32 (pacote A) |
| Controle de versão e processo | Branches, PR com modelo, revisão e proteção da `main` | `.github/`, histórico de PRs #1 a #41 | GitHub |

**Mudança em relação à Sprint 1:** o plano previa a stack "React, Node, Python" e o custo estimado de R$ 2.070,00. A stack final é só TypeScript (decisão D11), e a hospedagem não tem custo. Os detalhes estão em `docs/entregas/Sprint2_Dificuldades_Decisoes.md`.

### 2. Banco de Dados

| Conteúdo da disciplina | O que foi aplicado | Onde está | Evidência |
|---|---|---|---|
| Modelagem relacional | Usuário, candidato, vaga, etapas, candidatura, avaliação, desafio, envio de código e compatibilidade. Candidato e vaga são N:N por meio da candidatura | `prisma/schema.prisma`, `docs/diagramas/01_DER_PNG` | `docs/entregas/Sprint3_Banco_de_Dados.md` |
| Integridade (RN007) | E-mail único; uma candidatura por candidato e vaga | `prisma/migrations/20261119000000_indices_e_unicidade` | `TI/application-race.test.ts` |
| Índices de busca (RF09) | Índices para busca por nome, e-mail e tecnologia, e para os painéis | mesma migration | `TI/jobs-overview.test.ts`, `TE/candidate-search.spec.ts` |
| Migrations versionadas | 16 migrations aplicadas em ordem no CI e na produção | `prisma/migrations/`, `scripts/check-migrations.ts` | CI: `migrate deploy` |
| Imutabilidade (RN003) | A avaliação registrada não pode ser alterada (trigger no banco) | `prisma/migrations/20260912000001_evaluation_immutability` | `TI/evaluation-immutable.test.ts`, `TI/evaluation-decision-immutable.test.ts` |
| Controle de acesso | Row Level Security em todas as tabelas; o CI falha se alguma tabela ficar sem RLS | `prisma/migrations/20261123000000_rls_todas_as_tabelas`, `.github/workflows/ci.yml` | CI da `main` |
| Criptografia em repouso (RNF01, RNF05) | Dados pessoais e currículos cifrados com AES-256-GCM antes de gravar | `S/crypto.ts`, `scripts/reencrypt.ts` | `TI/lgpd-encryption.test.ts` |
| Transações e concorrência | Decisões e candidaturas sem condição de corrida | `S/applications/decision.ts`, `S/applications/apply.ts` | `TI/decision-race.test.ts` |
| Backup | Dump cifrado do banco e dos currículos, com verificação | `.github/workflows/backup-banco.yml` | [run de 29/11](https://github.com/daviferreira-dev/CLTech/actions/runs/46279149332) |

**Mudança em relação à Sprint 1:** o plano dizia que o "score de IA" seria imutável. Hoje só a **avaliação** é imutável. A **compatibilidade** (JobMatch) é recalculada quando o currículo ou o GitHub mudam, porque um número antigo enganaria o recrutador. O controle "por campo" foi substituído por RLS por tabela mais criptografia dos campos pessoais.

### 3. Linguagem de Programação

| Conteúdo da disciplina | O que foi aplicado | Onde está | Evidência |
|---|---|---|---|
| Tipagem estática | TypeScript em todo o projeto, front e back | `src/`, `tsconfig.json` | CI: verificação de tipos |
| Validação de dados | Esquemas Zod em toda entrada da API | `L/validation/` | `TU/errors.test.ts`, `TU/mensagens-de-erro.test.ts` |
| Expressões regulares e texto | Busca de tecnologias no currículo por palavra inteira | `S/matching/score.ts` | `TI/matching-score.test.ts` |
| Leitura de arquivos | Extração de texto de PDF e DOCX | `S/matching/text-extract.ts`, `S/candidates/resume-parse.ts` | `TU/resume-parse.test.ts`, `TU/resume-pdf-fixture.test.ts` |
| Execução de código de terceiros (RF05, RF06) | O código do candidato roda em JavaScript, TypeScript, Python, Java, C++ ou Go e é comparado aos casos de teste | `S/sandbox/index.ts`, `S/code-test/grading.ts` | `TI/code-test.test.ts`, `TU/local-sandbox.test.ts` |
| Programação assíncrona | Correção e recálculo sem travar a resposta | `S/background.ts`, `S/matching/recompute.ts` | `TI/matching-recompute.test.ts` |

**Mudança em relação à Sprint 1:** o plano usava Python para ler currículos e corrigir código. A equipe trocou por TypeScript (decisão D11) para ter uma linguagem só, um deploy só e nenhum custo de servidor. Python continua sendo uma das linguagens que o **candidato** pode usar no desafio.

### 4. Desenvolvimento Back-End

| Conteúdo da disciplina | O que foi aplicado | Onde está | Evidência |
|---|---|---|---|
| API REST | 44 rotas em `A/api/`, documentadas | `A/api/`, `docs/api.md` | Testes de integração em `TI/` |
| Autenticação e perfis (RF01, RN004) | Candidato, Recrutador e Administrador; senha com hash; sessão; troca e recuperação de senha | `S/auth/`, `src/middleware.ts`, `L/guards.ts` | `TI/auth.test.ts`, `TI/password-reset.test.ts`, `TE/login.spec.ts` |
| OAuth (RF02) | Login com GitHub e LinkedIn | `S/auth/config.ts`, `S/auth/oauth-email.ts` | `TI/oauth-login.test.ts` |
| Integração com API externa (RF02-A1) | Coleta de linguagens e repositórios do GitHub | `S/integrations/github.ts`, `S/candidates/external-accounts.ts` | `TI/external-accounts.test.ts` |
| Pipeline configurável (RF04) | Cada vaga tem suas etapas; o candidato avança ou é reprovado | `S/jobs/builder.ts`, `S/applications/decision.ts` | `TE/job-builder.spec.ts`, `TI/job-publish.test.ts` |
| Processamento assíncrono e nova tentativa (RF06-E1) | A correção roda em segundo plano; uma falha de infraestrutura não conta contra o candidato | `S/code-test/grading.ts`, `S/sandbox/index.ts` | `TI/code-test.test.ts` |
| E-mail transacional (RN005) | Avisos de candidatura, avanço, reprovação, resumo diário e senha | `S/email/` | `TI/email-notifications.test.ts`, `TU/mailer-retry.test.ts` |
| LGPD | Exportar os dados, excluir a conta, acesso restrito ao currículo | `S/candidates/privacy.ts`, `A/api/me/data-export/` | `TI/lgpd-rights.test.ts`, `TI/lgpd-access.test.ts` |
| Segurança | Limite de tentativas, cabeçalhos, caminhos seguros | `S/auth/rate-limit.ts`, `L/safe-path.ts` | `TI/security-hardening.test.ts` |

### 5. Front-End

| Conteúdo da disciplina | O que foi aplicado | Onde está | Evidência |
|---|---|---|---|
| Duas experiências na mesma aplicação | Área do candidato (perfil, vagas, candidaturas, desafios) e do recrutador (vagas, candidatos, painéis, modelos de e-mail) | `A/(candidate)/`, `A/(recruiter)/`, `A/(public)/` | `docs/entregas/evidencias-sprint3/telas/` |
| Tudo pelo navegador | Nenhuma instalação; o editor do desafio roda na página | `A/(candidate)/desafios/[applicationId]/ChallengeWorkspace.tsx` | `TE/application.spec.ts` |
| Responsividade (RNF04: 1280px e 360px) | Layout testado nas duas larguras, sem rolagem lateral | `C/layout/`, `src/app/globals.css` | `docs/entregas/evidencias-sprint3/medicoes.json` (`overflowPx: 0`) |
| Acessibilidade (WCAG nível A) | Rótulos, foco visível, `lang="pt-BR"`, imagens com `alt`, tema claro e escuro | `C/ui/`, `C/layout/ThemeToggle.tsx` | `medicoes.json` (`imgSemAlt`, `inputsSemRotulo` e `botoesSemNome` zerados); PR #33 |
| Desempenho | Medição de TTFB, FCP e LCP nas telas principais | `docs/entregas/evidencias-sprint3/medicoes.json` | `docs/entregas/Sprint3_Relatorio_Testes.md` |
| Usabilidade e mensagens | Mensagens de erro claras e formulários que apontam o campo errado | `L/errors.ts`, `C/recruiter/JobBuilder.tsx` | `TU/mensagens-de-erro.test.ts`, `TE/error-codes.spec.ts` |

### 6. Frameworks de Front-End (React)

| Conteúdo da disciplina | O que foi aplicado | Onde está | Evidência |
|---|---|---|---|
| Componentização | Biblioteca própria de componentes (botão, cartão, campo, diálogo, menu...) | `C/ui/` | Usados em todas as telas |
| Construtor de pipeline (RF04-A3) | O recrutador monta e reordena as etapas da vaga | `C/recruiter/JobBuilder.tsx` | `TE/job-builder.spec.ts` |
| Editor com retorno da execução (RF05, RF06) | Rodar os testes de exemplo, ver o resultado, salvar rascunho e enviar | `ChallengeWorkspace.tsx` e as rotas `code-test/run`, `draft` e `submit` | `TE/application.spec.ts`, `TI/code-test.test.ts` |
| Estado e renderização no servidor | React Server Components buscam os dados; componentes cliente cuidam da interação | `A/`, `C/layout/RefreshOnFocus.tsx` | Build do CI |
| Animação | Transições de página e entrada dos elementos, respeitando `prefers-reduced-motion` | `C/motion/Reveal.tsx` | PR #29 |

**Mudança em relação à Sprint 1:** o plano falava em "arrastar" os blocos. A versão final usa botões "mover para cima/baixo", que funcionam pelo teclado e em leitor de tela (acessibilidade).

### 7. Redes

| Conteúdo da disciplina | O que foi aplicado | Onde está | Evidência |
|---|---|---|---|
| HTTPS obrigatório (RNF01, RNF05) | Toda comunicação por HTTPS na Vercel; cookies de sessão seguros | `vercel.json`, `S/auth/config.ts` | Smoke de produção |
| Cabeçalhos de segurança | Content-Security-Policy com nonce por requisição | `L/csp.ts`, `src/middleware.ts` | `TU/security-hardening.test.ts` |
| Consumo de APIs externas | GitHub, OAuth do LinkedIn e GitHub, Judge0, SMTP | `S/integrations/github.ts`, `S/sandbox/index.ts`, `S/email/mailer.ts` | `TI/external-accounts.test.ts`, `TI/oauth-login.test.ts` |
| Isolamento do sandbox (RNF06) | O código do candidato roda fora do nosso servidor, no Judge0, sem acesso à rede nem aos nossos arquivos; tem limite de tempo e memória | `S/sandbox/index.ts` | `TI/code-test.test.ts` |
| Proteção contra abuso | Limite de tentativas por IP e por conta | `S/auth/rate-limit.ts`, `prisma/migrations/20261030180000_rate_limit` | `TI/security-hardening.test.ts` |
| Tempo limite e nova tentativa | Chamadas externas com timeout; o envio de e-mail tenta de novo | `S/sandbox/index.ts`, `S/email/mailer.ts` | `TU/mailer-retry.test.ts` |

**Mudança em relação à Sprint 1:** o plano usava **WebSocket** para o retorno em tempo real. A Vercel não mantém conexões abertas no plano grátis. Por isso o resultado chega na resposta da própria requisição, e as listas se atualizam quando o usuário volta à aba (`RefreshOnFocus`). O efeito para o usuário é o mesmo, sem custo de servidor.

### 8. Computação em Nuvem

| Conteúdo da disciplina | O que foi aplicado | Onde está | Evidência |
|---|---|---|---|
| Hospedagem serverless | Next.js na Vercel, região São Paulo (`gru1`) | `vercel.json`, `docs/deploy-vercel.md` | https://cltech-3aq.vercel.app |
| Banco gerenciado | Postgres no Supabase, com migrations aplicadas por script | `scripts/migrate-production.mjs` | `docs/manual-execucao.md` |
| Tarefas agendadas | Cron da Vercel expira desafios e envia o resumo diário ao recrutador | `vercel.json` (`crons`), `A/api/internal/` | `TI/recruiter-digest.test.ts` |
| CI/CD | GitHub Actions roda lint, tipos, migrations, RLS, testes e build; a Vercel publica a `main` | `.github/workflows/ci.yml` | [CI da `main`](https://github.com/daviferreira-dev/CLTech/actions/runs/46460732471) |
| Monitoramento (RNF02) | Smoke test na produção a cada 6 horas | `.github/workflows/smoke-producao.yml` | [run de 30/11](https://github.com/daviferreira-dev/CLTech/actions/runs/46461058872) |
| Backup e recuperação | Backup cifrado do banco e dos currículos; plano de incidente | `.github/workflows/backup-banco.yml`, `docs/incidente.md` | [run de 29/11](https://github.com/daviferreira-dev/CLTech/actions/runs/46279149332) |
| Escala sob demanda (RNF03) | Funções serverless sobem conforme a procura; tarefas longas seguradas com `after` | `S/background.ts` | `medicoes.json` |

**Mudança em relação à Sprint 1:** o plano previa R$ 30,00 por mês de hospedagem e um **container por envio de código**. A solução final usa os planos grátis da Vercel e do Supabase e o Judge0 público como sandbox, com **custo zero**. Para usar um Judge0 próprio, basta trocar a variável `SANDBOX_URL`. A disponibilidade de 95% é monitorada pelo smoke, mas o plano grátis não dá garantia contratual (ver `Sprint3_Limitacoes_e_Evolucao.md`).

### 9. Ciência de Dados

| Conteúdo da disciplina | O que foi aplicado | Onde está | Evidência |
|---|---|---|---|
| Cálculo de compatibilidade (RN002) | Percentual de match entre o candidato e as tecnologias da vaga. Pesos: 60% currículo e 40% linguagens do GitHub, reponderado quando falta um dos sinais | `S/matching/score.ts`, `S/matching/recompute.ts` | `TI/matching-score.test.ts`, `TE/job-match.spec.ts` |
| Extração de dados de documentos | Texto do currículo em PDF e DOCX, com normalização | `S/matching/text-extract.ts` | `TU/resume-parse.test.ts` |
| Sinais do GitHub | Proporção de cada linguagem nos repositórios públicos | `S/integrations/github.ts` | `TI/external-accounts.test.ts` |
| Ranqueamento e painel (RF07, RF08) | Candidatos ordenados por compatibilidade; funil por etapa | `S/applications/list-for-job.ts`, `S/jobs/dashboard.ts` | `TE/dashboard.spec.ts` |
| Indicadores | Tempo até a contratação contra a meta da 3aq; candidatos parados há mais de 7 dias | `L/velocity.ts`, `S/jobs/metrics.ts`, `S/jobs/stalled.ts` | `TU/velocidade-indicadores.test.ts`, `TI/velocidade-indicadores.test.ts` |
| Viés algorítmico e decisão humana | Regra explicável (mostra as tecnologias encontradas e as que faltam); a aprovação e a reprovação são sempre do recrutador; a avaliação fica registrada e não muda | `S/matching/score.ts` (`matched` e `missing`), `S/applications/decision.ts` | `TI/evaluation-decision-immutable.test.ts` |

**Mudança em relação à Sprint 1:** o plano usava **NLP** para classificar currículos. A versão final usa uma regra determinística e explicável, sem modelo de IA (decisão D11). O motivo: o recrutador consegue ver por que o candidato teve aquele percentual, o que reduz o risco de viés escondido, e não há custo de API.

### 10. Automação Industrial (analogia)

| Conceito da disciplina | Equivalente no CLTech | Onde está | Evidência |
|---|---|---|---|
| Linha de produção com estações | Cada vaga é uma linha: currículo → desafio de código → GitHub → entrevistas → proposta | `L/processStages.ts`, `S/jobs/builder.ts` | `TE/job-builder.spec.ts` |
| Inspeção antes de liberar a peça | Cada etapa só avança com a decisão registrada; o teste de código é corrigido automaticamente | `S/applications/decision.ts`, `S/code-test/grading.ts` | `TI/code-test.test.ts` |
| Controle de qualidade automático (CI/CD) | Todo PR passa pela mesma bateria de testes antes de entrar na `main` | `.github/workflows/ci.yml` | CI da `main` |
| Automação de tarefas repetitivas (RPA) | E-mails de retorno enviados sozinhos a cada mudança de etapa | `S/email/notify.ts`, `L/emailMoments.ts` | `TI/email-notifications.test.ts` |
| Supervisão e alarme | Smoke de produção e resumo diário de candidatos parados | `.github/workflows/smoke-producao.yml`, `S/jobs/digest.ts` | `TI/recruiter-digest.test.ts` |
| Rotina programada | Cron expira os rascunhos de desafio vencidos todo dia | `vercel.json`, `S/code-test/session.ts` (`expireOverdueDrafts`) | `A/api/internal/code-tests/expire/route.ts` |

## Diferenças entre a Sprint 1 e a entrega final

| Planejado na Sprint 1 | Entregue | Motivo |
|---|---|---|
| Python e NLP | TypeScript e regra explicável | Decisão D11: uma linguagem, custo zero, resultado auditável |
| WebSocket | Resposta da requisição e atualização ao voltar à aba | Plano grátis da Vercel não mantém conexão aberta |
| Container próprio por envio | Judge0 público, trocável por variável | Custo zero; isolamento garantido pelo Judge0 |
| R$ 30,00/mês de nuvem | R$ 0,00 | Planos grátis da Vercel e do Supabase |
| Score de IA imutável | Avaliação imutável; compatibilidade recalculada | Um número desatualizado enganaria o recrutador |
| Controle de acesso por campo | RLS por tabela e criptografia dos campos pessoais | Mesmo objetivo com o recurso nativo do Postgres |
| Arrastar blocos no construtor | Botões de mover, acessíveis pelo teclado | Acessibilidade (WCAG A) |

Essas mudanças estão registradas no ERS v2.1 e em `docs/entregas/Sprint2_Dificuldades_Decisoes.md`. A aprovação delas pelo orientador não está presumida.
