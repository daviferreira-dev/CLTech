# Matriz de rastreabilidade — CLTech

**Projeto:** Plataforma de Seleção Automatizada e Inteligente de Talentos da 3aq Tecnologia  
**Instituição:** Faculdade de Tecnologia SENAI Taubaté — Análise e Desenvolvimento de Sistemas  
**Entrega:** Sprint 3 · **Revisão:** 30/11/2026 · **Versão:** 3.2 — ERS final v2.1  
**Base de implementação:** [`main` @ `66fa9eebb2`](https://github.com/daviferreira-dev/CLTech/commit/66fa9eebb2cdfeecc40e2fa924322b2353f8f724) (30/11/2026; PR #39). Os PRs #40 a #43, posteriores, só alteram documentação, então a base de código não muda.  
**Base documental vigente na main:** [ERS v2.1](https://github.com/daviferreira-dev/CLTech/blob/8d1b6d5/docs/entregas/CLTech%20-%20ERS%20v2.1.pdf) (PR #43), que incorpora a revisão 1.2 da equipe e a figura do DER à v2.0 (PR #34) sem mudar requisitos; registro em `docs/entregas/Sprint3_ERS_mudancas.md`. As referências a "ERS v2.0" nas seções abaixo valem para a v2.1. ERS v1.1 e v2.0 preservados em `docs/entregas/_versoes/` como fonte histórica.  
**Consolidação:** PRs #32–#39 integrados; diagramas do #38 e evidências do #36 incorporados. O número 3.1 é da matriz, não do ERS. A aprovação de alterações de escopo pelo orientador não é presumida pelo merge.

## 1. Identificação, escopo e critérios

Esta matriz relaciona requisitos oficiais (RF, RNF, RN), requisitos técnicos (FR, NFR), casos de uso, implementação e evidências de verificação. A seção 5 registra os identificadores técnicos sem os converter em novos RFs oficiais; a seção 5.14 registra alterações integradas pelos PRs #33 e #39. As extensões sem ID formal aparecem como complementos de implementação, não como novos requisitos oficiais. A matriz de integração das unidades curriculares constitui outro entregável: [`docs/entregas/Sprint3_Matriz_Unidades_Curriculares.md`](entregas/Sprint3_Matriz_Unidades_Curriculares.md).

**Fontes de referência:** [ERS v2.0 PDF](https://github.com/daviferreira-dev/CLTech/blob/66fa9eebb2cdfeecc40e2fa924322b2353f8f724/docs/entregas/CLTech%20-%20ERS%20v2.0.pdf), [ERS v1.1 histórico](https://github.com/daviferreira-dev/CLTech/blob/66fa9eebb2cdfeecc40e2fa924322b2353f8f724/docs/entregas/CLTech%20-%20ERS%20v1.1.pdf), [ERS v2.0 editável](https://github.com/daviferreira-dev/CLTech/blob/66fa9eebb2cdfeecc40e2fa924322b2353f8f724/docs/entregas/CLTech%20-%20ERS%20v2.0.docx), [matriz de 20/10](https://github.com/daviferreira-dev/CLTech/blob/78480f2870/docs/rastreabilidade.md), [especificações](https://github.com/daviferreira-dev/CLTech/tree/66fa9eebb2cdfeecc40e2fa924322b2353f8f724/specs), [divergências](https://github.com/daviferreira-dev/CLTech/blob/66fa9eebb2cdfeecc40e2fa924322b2353f8f724/specs/001-portal-candidatura/ers-divergences.md), [README](https://github.com/daviferreira-dev/CLTech/blob/66fa9eebb2cdfeecc40e2fa924322b2353f8f724/README.md), [linha de base](https://github.com/daviferreira-dev/CLTech/blob/66fa9eebb2cdfeecc40e2fa924322b2353f8f724/docs/entregas/linha-de-base.md).

**Método e limites:** inventário da árvore anterior (439 arquivos), comparação dos 101 commits até 27/11 e revisão dos 2 commits posteriores (PR #32, 37 arquivos alterados), revisão das 11 specs de funcionalidades, diagramas de casos de uso em PlantUML, seleção de serviços/rotas/schema/testes e resultados de Actions. Na revisão 3.1, confirmaram-se os merges #33–#39, a árvore final de 489 arquivos, a presença de migrations e testes novos e os logs do CI final. O texto de uma cópia do ERS v1.1 disponível na biblioteca foi conferido; o ERS v2.0 foi analisado por seu registro de mudanças, mas seus binários não puderam ser recuperados integralmente pelo conector. A cópia consultada tem tamanho diferente do DOCX no GitHub: a equivalência binária não está confirmada. Conferir o ERS v2.0 binário e suas figuras antes da entrega acadêmica definitiva. A aplicação não foi executada localmente nesta revisão; não houve acesso a configuração real do SMTP, Judge0 ou dados de produção.

**Legenda de implementação (I):** `I` = implementado no código; `P` = parcial/divergente; `N` = não implementado identificado; `PL` = planejado; `PR` = proposta ainda não aprovada; `H` = requisito histórico de sprint, superado ou restrito ao diff original; `?` = evidência insuficiente para concluir. **Legenda de verificação (V):** `V` = evidência automatizada pertinente ou inspeção documental explicitada, para o critério indicado; `P` = evidência parcial; `NV` = não verificado; `B` = bloqueado por dependência. Um teste existente não prova, por si só, aprovação. As referências de testes são cobertura identificada; o CI final de 30/11 (E2) passou nos jobs `check` e `e2e`, com 443/443 Vitest e 124/124 E2E. E5 registra o bloqueio histórico de 27/11. Validação parcial de requisito amplo não implica regressão comprovada.

**Convenções:** caminhos relativos à raiz do repositório; `S/` = `src/server/`; `A/` = `src/app/`; `L/` = `src/lib/`; `C/` = `src/components/`; `TI/` = `tests/integration/`; `TU/` = `tests/unit/`; `TE/` = `tests/e2e/`. Nomes de arquivo precedidos por esses prefixos são referências de código/testes. Diretórios apontam conjuntos de arquivos. IDs de FR/NFR/SC devem ser interpretados junto à spec (por exemplo, `001:FR-001` e `003:FR-001` não são o mesmo requisito). Faixas inclusivas e agrupamentos com cobertura comum são usados apenas onde os requisitos compartilham evidências.

### 1.1 Evidências gerais de execução

| Referência | Data | Resultado | Limite |
|---|---|---|---|
| E1 — [Relatório Sprint 2](https://github.com/daviferreira-dev/CLTech/blob/66fa9eebb2cdfeecc40e2fa924322b2353f8f724/docs/entregas/Sprint2_Relatorio_Testes.md) | 24/10/2026 | 137/137 Vitest; 58/58 E2E | Histórico |
| E2 — [CI final da main](https://github.com/daviferreira-dev/CLTech/actions/runs/46460732471) | 30/11/2026 | `check` e `e2e` aprovados; 443/443 Vitest em 52 arquivos; 124/124 E2E; lint, tipos, schema, migrate deploy, RLS em todas as tabelas e build aprovados | Logs consultados; guarda específica de migrations novas pulada neste run; não prova SLA, WCAG integral nem sandbox real |
| E3 — [Smoke de produção](https://github.com/daviferreira-dev/CLTech/actions/runs/46461058872) | 30/11/2026 | Aprovado no commit final | Checagem pontual; não comprova uptime nem todos os fluxos autenticados |
| E4 — [Backup do banco e storage](https://github.com/daviferreira-dev/CLTech/actions/runs/46279149332) | 29/11/2026 | Dump cifrado, verificação do backup, currículos cifrados e upload aprovados | Histórico; não comprova restauração integral |
| E5 — [CI histórico](https://github.com/daviferreira-dev/CLTech/actions/runs/46044887425) | 27/11/2026 | check aprovado, E2E bloqueado no Chromium | Superado por E10 e E2 |
| E6 — [Relatório Sprint 3](https://github.com/daviferreira-dev/CLTech/blob/66fa9eebb2cdfeecc40e2fa924322b2353f8f724/docs/entregas/Sprint3_Relatorio_Testes.md) | 30/11/2026 | 402/402 Vitest; 114/114 E2E; cobertura de linhas 27,9% total e 80,2% na lógica de servidor | Execução local documentada sobre `3665dbf` (PR #31); relatório integrado pelo #36; não atribuir esses totais ao commit final |
| E7 — [PR #33](https://github.com/daviferreira-dev/CLTech/pull/33) | 30/11/2026 | Autor declara 403 Vitest e 114 E2E localmente | Histórico da branch; integração confirmada e CI final em E2 |
| E8 — [PR #38](https://github.com/daviferreira-dev/CLTech/pull/38) | 30/11/2026 | Autor declara 402 Vitest e 114 E2E com seed de demonstração | Histórico da branch; integração confirmada |
| E9 — [PR #39](https://github.com/daviferreira-dev/CLTech/pull/39) | 30/11/2026 | Autor declara 424 Vitest e 124 E2E localmente | Histórico da branch; E2 é a evidência integrada posterior |
| E10 — [CI do PR #32 na main](https://github.com/daviferreira-dev/CLTech/actions/runs/46433431954) | 30/11/2026 | check e E2E aprovados após fixar Ubuntu 24.04 | Commit histórico `bcbec20ffa` |

E2: [job check](https://github.com/daviferreira-dev/CLTech/actions/runs/46460732471/job/141995918947) e [job e2e](https://github.com/daviferreira-dev/CLTech/actions/runs/46460732471/job/141995918403). Os logs registram 443 testes Vitest em 52 arquivos e 124 testes Playwright. Resultados não são somados a execuções anteriores.

### 1.2 Escopo da consolidação e controle de versões

Consulta de 30/11/2026: a main está em `66fa9eebb2cdfeecc40e2fa924322b2353f8f724` (merge do #39, 13h20 BRT); não há PRs abertos. O arquivo publicado é o proveniente do #34 (blob `6050879db93211e9995cbc3819a9374de9b65971`). A revisão 3.1 substitui sua rastreabilidade desatualizada sem alterar o ERS ou o código. As fontes de código, specs e diagramas das tabelas estão fixadas no commit final.

| PR | Escopo | Integração na main (30/11/2026, BRT) |
|---|---|---|
| [#32](https://github.com/daviferreira-dev/CLTech/pull/32) | Segurança, concorrência, índices, limites, CI | 10h55; §5.13 |
| [#33](https://github.com/daviferreira-dev/CLTech/pull/33) | RLS, acessibilidade, PDF textual, limpeza | 12h19; §5.14 |
| [#34](https://github.com/daviferreira-dev/CLTech/pull/34) | ERS v2.0, matriz, backlog, limitações, guia | 12h25; §9.1 |
| [#35](https://github.com/daviferreira-dev/CLTech/pull/35) | README, API e manual | 12h51; §9.1 |
| [#36](https://github.com/daviferreira-dev/CLTech/pull/36) | Relatório de testes e evidências | 12h57; E6, §7.3 |
| [#37](https://github.com/daviferreira-dev/CLTech/pull/37) | Participação individual | 13h07; entrega auxiliar |
| [#38](https://github.com/daviferreira-dev/CLTech/pull/38) | Diagramas, seed demonstrativo, dicionário | 13h13; §6.2, §9.1 |
| [#39](https://github.com/daviferreira-dev/CLTech/pull/39) | Datas, vagas, remoção de currículo | 13h20; §5.14, §6.3 |

A fonte [Sprint3_ERS_mudancas.md](https://github.com/daviferreira-dev/CLTech/blob/66fa9eebb2cdfeecc40e2fa924322b2353f8f724/docs/entregas/Sprint3_ERS_mudancas.md) registra as mudanças da v1.1 para v2.0, sem criação ou remoção de requisitos oficiais. O DOCX/PDF v2.0 não foi integralmente conferido; a ratificação de redação e figuras segue pendente. A integração de PR não equivale a aprovação acadêmica de mudança de escopo.

## 2. Requisitos funcionais oficiais (ERS §2.1 e §2.4)


| ID / prioridade | Requisito | Specs / FR | Implementação principal | Verificação identificada | I | V | Observações |
| --- | --- | --- | --- | --- | --- | --- | --- |
| RF01 / MVP | Autenticação e cadastro | 001 FR-001–008; 004 FR-101; complementos §5.12 | `S/auth/`, `A/(auth)/`, `A/api/auth/`, `L/guards.ts` | `TI/auth.test.ts`, `TI/session-orphan.test.ts`, `TI/oauth-login.test.ts`, `TI/oauth-avatar.test.ts`, `TI/password-reset.test.ts`, `TU/security-hardening.test.ts`, `TE/auth.spec.ts`, `TE/login.spec.ts`, `TE/password-reset.spec.ts`; E1/E2 | I | P | OAuth GitHub; LinkedIn depende das credenciais/provedor. Cadastro público cria candidato. Sessão JWT, avatar OAuth e redefinição de senha por fluxo próprio; o hash não é recuperado. PR #32 exige e-mail verificado no OAuth e recusa provedor desconhecido; LinkedIn só com ambas as credenciais. ERS v2.0 explicita recuperação/troca, verificação OAuth e limites; §9.1. |
| RF02 / MVP | Gestão de perfil do candidato | 001 FR-009–017; 003 FR-007; 007 FR-701–710; 006 FR-305 | `S/candidates/`, `S/integrations/github.ts`, `A/(candidate)/perfil/`, `A/api/me/profile/`, `A/api/me/resume/`, `A/api/me/external-accounts/` | `TI/profile-details.test.ts`, `TI/resume-upload.test.ts`, `TI/resume-access.test.ts`, `TI/external-accounts.test.ts`, `TU/resume-parse.test.ts`, `TU/resume-pdf-fixture.test.ts`, `TI/relato-testador.test.ts`, `TE/relato-testador.spec.ts`, `TU/profile-form.test.ts`, `TE/profile.spec.ts`; E1/E2 | P | P | Perfil completo e sugestão de preenchimento; GitHub coleta, LinkedIn/Lattes links. E-mail é identidade somente leitura no perfil; FR-009 prevê edição. Coleta real com provedores pendente de validação. PR #32: upload limitado a 10 e sincronização a 5 por 15 min/usuário; índice parcial garante um currículo vigente. PR #33 implementa fixture PDF textual; PR #39 implementa remoção de currículo e formato de datas, ver §5.14. ERS v2.0 distingue 4,5 MB da hospedagem do limite de 5 MB do requisito. |
| RF03 / MVP | Busca e candidatura a vagas | 001 FR-018–029; 002 FR-032–037; 004 FR-102–109; 007 FR-708 | `S/jobs/list.ts`, `S/jobs/detail.ts`, `S/applications/apply.ts`, `S/applications/list.ts`, `S/matching/`, `A/(public)/vagas/`, `A/(candidate)/candidaturas/` | `TI/application-race.test.ts`, `TI/evaluation-on-apply.test.ts`, `TI/matching-score.test.ts`, `TI/matching-recompute.test.ts`, `TI/relato-testador.test.ts`, `TI/email-notifications.test.ts`, `TE/application.spec.ts`, `TE/job-match.spec.ts`, `TE/my-applications.spec.ts`; E1/E2 | P | P | Listagem pública, candidatura única com currículo, avaliação transacional. FR-034 diverge: match ausente é calculado na leitura; perfil com tecnologias também é sinal. PR #32: recálculo de vaga em lotes de 10, com isolamento de falhas por candidato. ERS v2.0 documenta fallback de match na leitura; PR #39 remove match sem sinal e tratar corrida com remoção de currículo (§5.14). |
| RF04 / MVP | Configuração do pipeline de seleção | 002 FR-038–042; 005 FR-203/206; complementos §5.12 | `S/jobs/builder.ts`, `L/processStages.ts`, `C/recruiter/JobBuilder.tsx`, `A/api/recruiter/jobs/`, `S/code-test/challenges.ts` | `TI/job-publish.test.ts`, `TI/job-lock.test.ts`, `TI/stage-email-template.test.ts`, `TI/job-close-on-approval.test.ts`, `TE/job-builder.spec.ts`, `TI/relato-testador.test.ts`, `TE/relato-testador.spec.ts`; E1/E2 | I | P | Rascunho, configuração, publicação, travas de stack/requisitos/etapas, catálogo, modelos de e-mail e encerramento. Agenda de entrevista integra decisões (RF08). ERS v2.0 explicita catálogo, e-mail e fechamento; PR #39 acrescenta exclusão de rascunho, reabertura e arquivo (§5.14). |
| RF05 / MVP | Aplicação de teste de código | 005 FR-201–208; RN006; RNF06 | `S/code-test/session.ts`, `S/code-test/challenges.ts`, `A/(candidate)/desafios/`, `A/api/me/applications/[id]/code-test/`, `A/api/internal/code-tests/expire/` | `TI/code-test.test.ts`, `TU/local-sandbox.test.ts`, `TE/error-codes.spec.ts`; E1/E2 | I | P | Editor, rascunho cifrado, tempo de servidor, até 20 execuções visíveis (teto geral), submissão única/expiração. PR #32: trava persistente por candidato (3 min), reserva e devolução de crédito, sem transação durante HTTP; orçamento 90s. Judge0 real não validado nesta revisão. ERS v2.0 explicita linguagens e aviso de etapa; a fixture de currículo do PR #33 não comprova Judge0 real. |
| RF06 / MVP | Correção automática e geração de relatório | 005 FR-201–205/208–209; RN003; RNF03/06 | `S/code-test/grading.ts`, `S/code-test/report.ts`, `S/sandbox/index.ts`, `S/applications/detail.ts` | `TI/code-test.test.ts`, `TI/evaluation-immutable.test.ts`; E1/E2 | P | P | Nota e relatório sem avanço automático; retentativa única por ciclo e reabertura após falha persistente (diverge de limite absoluto do ERS); PR #32: orçamento de 240s por rodada, reenfileiramento sem perda de submissão ao exceder prazo; dependência externa e prazo total de 5 min não comprovados. ERS v2.0 explicita Judge0 público; mantêm-se limites de validação. |
| RF07 / MVP | Painel de recrutamento multi-vaga | 002 FR-043–046; 010 FR-1001–1009; 004 US4 | `S/jobs/dashboard.ts`, `S/jobs/overview.ts`, `S/jobs/metrics.ts`, `S/jobs/stalled.ts`, `S/jobs/digest.ts`, `A/(recruiter)/recrutamento/` | `TI/jobs-overview.test.ts`, `TI/velocidade-indicadores.test.ts`, `TI/recruiter-digest.test.ts`, `TU/velocidade-indicadores.test.ts`, `TE/dashboard.spec.ts`, `TE/jobs-overview.spec.ts`, `TI/relato-testador.test.ts`, `TE/velocidade-indicadores.spec.ts`; E1/E2 | I | P | Métricas determinísticas, visão geral, gargalo, tempo até proposta, candidatos parados e resumo diário. D4: aval do orientador não localizado. Meta empresarial não comprovada. ERS v2.0 incorpora spec 010; PR #39 inclui filtros de vagas arquivadas (§5.14). |
| RF08 / MVP | Análise detalhada do candidato | 002 FR-047–050; 007 FR-710; 009 FR-901–910 e sufixos; 005 FR-209 | `S/applications/detail.ts`, `S/applications/decision.ts`, `S/applications/interview-evaluation.ts`, `S/applications/bulk-decision.ts`, `A/api/recruiter/applications/`, `A/(recruiter)/recrutamento/vagas/` | `TI/avaliacao-rh.test.ts`, `TI/decision-race.test.ts`, `TI/evaluation-decision-immutable.test.ts`, `TU/interview-criteria.test.ts`, `TE/application-detail.spec.ts`, `TE/avaliacao-rh.spec.ts`; E1/E2 | I | P | Ficha humana separada do score automático; motivo obrigatório na reprovação, retorno opcional, decisão em lote e dados de entrevista. PR #32: decisão condicional na mesma etapa, conflito 409 para decisão concorrente; índice parcial de etapa aberta única. Export ampliado pendente (FR-909). ERS v2.0 formaliza ficha, motivo e lote; PR #39 não restaura decisões anteriores na reabertura. |
| RF09 / Desejável | Busca e histórico de candidatos | 002 FR-051–053; 004 US6 | `S/candidates/search.ts`, `A/api/recruiter/candidates/`, `A/(recruiter)/recrutamento/candidatos/` | `TE/candidate-search.spec.ts`; E1/E2 | P | P | Busca e agrupamento implementados. A ação “Convidar para nova vaga” aponta para `/recrutamento/vagas`, sem envio de convite; fluxo permanece pendente. ERS v2.0 registra convite como atalho, não envio. |


## 3. Requisitos não funcionais oficiais (ERS §2.2 e §2.4)


| ID / prioridade | Critério do ERS | Implementação / spec | Evidência | I | V | Lacuna |
| --- | --- | --- | --- | --- | --- | --- |
| RNF01 / MVP | HTTPS, AES-256 para dados sensíveis e hash Argon2id | 001 FR-007/016; 006; `S/crypto.ts`, `S/auth/`, `next.config.ts`, `S/reencrypt.ts` | `TI/lgpd-encryption.test.ts`, `TI/auth.test.ts`, `TU/security-hardening.test.ts`, `TI/avaliacao-rh.test.ts`; E2/E3/E4 | I | P | Criptografia seletiva; nome/e-mail e campos de busca não são cifrados conforme ERS v1.1. Validar cobertura de HTTPS e campos em ambiente real. PR #33 habilita RLS por migration e checagem SQL aprovada no CI final; não substitui guardas da aplicação. |
| RNF02 / Desejável | 95% em dias úteis 08h–20h; aviso 24h e manutenção ≤2h | `.github/workflows/smoke-producao.yml`, `docs/incidente.md` | E3; smoke periódico a cada 6h | P | P | Monitoramento pontual existente; não mede disponibilidade contínua, nem prova comunicado/janela de manutenção. |
| RNF03 / Desejável | Consultas ≤3s com 50 simultâneos; relatório ≤5min | 001 SC-005; 002 FR-034/SC-013; `S/matching/recompute.ts`, `S/code-test/grading.ts` | `TI/matching-recompute.test.ts`, `TI/code-test.test.ts`; E2 | P | P | Sem teste de carga e cronometragem real do sandbox; fallback calcula match faltante na leitura; tempo máximo não comprovado. PR #32: índices de consulta, lotes de 10 e execução HTTP sem transação; orçamentos de 90s/240s não comprovam o SLA. E6 contém medições locais de tela, não teste de carga; §7.3. |
| RNF04 / MVP | Responsividade 360/1280px, WCAG A, carga inicial <2s | 003 NFR-001–005; 004; `C/ui/`, `C/layout/`, `A/globals.css`, `tailwind.config.ts` | E1 histórico, `playwright.config.ts`, E2 E2E aprovado | P | P | Falta auditoria integral de acessibilidade/performance; E2E atual aprovado. E6 registra medidas locais e problemas de rótulo/alvos; PR #33 integra correções; §7.3. |
| RNF05 / MVP | LGPD: dados sem busca cifrados, acesso restrito, exportação/exclusão | 006; 007 FR-709; 009 FR-907a/909; 012; `S/candidates/privacy.ts`, `S/auth/adapter.ts`, `S/crypto.ts`, `A/(public)/privacidade/` | `TI/lgpd-rights.test.ts`, `TI/lgpd-access.test.ts`, `TI/lgpd-encryption.test.ts`, `TI/resume-access.test.ts`, `TI/relato-testador.test.ts`; E2 | P | P | Exportação e exclusão básicas; fichas, notas e motivo/retorno ainda ausentes no export ampliado; retenção proposta; avaliação técnica não é parecer de conformidade legal. PR #33 integra RLS em todas as tabelas; PR #39 integra remoção seletiva de currículo; §5.14. |
| RNF06 / MVP | Sandbox sem rede/host; máximo 10s por submissão | 005 FR-208/NFR-201–202; `S/sandbox/index.ts`, `L/codeTest.ts`, `docs/deploy-vercel.md` | `TI/code-test.test.ts` (simulado), `TU/local-sandbox.test.ts`, `TU/security-hardening.test.ts`; E2 | P | B | Judge0 público documentado; limite de CPU por caso e wall time adicional, não prova 10s totais por submissão. Local sem isolamento não serve de evidência. CT-RNF06 real pendente. |


## 4. Regras de negócio oficiais (ERS §2.3 e §2.4)


| ID / prioridade | Regra | Implementação | Verificação | I | V | Observação |
| --- | --- | --- | --- | --- | --- | --- |
| RN001 / MVP | Triagem antes da exposição ao RH | `S/applications/apply.ts`, `S/matching/score.ts` | `TI/evaluation-on-apply.test.ts`, `TI/matching-score.test.ts`; E1/E2 | I | V | Avaliação RESUME_MATCH na mesma transação; motor determinístico, não LLM externo. |
| RN002 / MVP | Stack e requisitos obrigatórios para publicar | `S/jobs/builder.ts` | `TI/job-publish.test.ts`, `TI/job-lock.test.ts`; E1/E2 | I | V | Também exige etapas válidas e desafio quando aplicável. |
| RN003 / MVP | Score automático emitido imutável; decisão separada | `prisma/migrations/20260912000001_evaluation_immutability/migration.sql`, `S/applications/decision.ts`, `S/code-test/grading.ts`, `S/matching/recompute.ts` | `TI/evaluation-immutable.test.ts`, `TI/evaluation-decision-immutable.test.ts`, `TI/matching-recompute.test.ts`; E1/E2 | I | V | Evaluation imutável; JobMatch é cache recalculável fora da avaliação histórica. Não confundir os dois. PR #32 protege decisão concorrente e unicidade da etapa aberta; `TI/decision-race.test.ts`. |
| RN004 / MVP | Relatórios e dados restritos a recrutador/admin, com acesso do titular aos próprios dados | `L/guards.ts`, `S/auth/session.ts`, `S/candidates/resume-access.ts`, `S/candidates/privacy.ts` | `TI/lgpd-access.test.ts`, `TI/resume-access.test.ts`, `TI/session-orphan.test.ts`; E1/E2 | I | P | Matriz de acesso automatizada; reconciliar redação restritiva do ERS com direitos do titular e autorizações reais. |
| RN005 / Desejável | Feedback automático por e-mail após triagem e/ou avaliação técnica, independente da decisão | `S/email/notify.ts`, `S/email/mailer.ts`, `S/applications/apply.ts`, `S/applications/decision.ts`, `S/jobs/builder.ts` | `TI/email-notifications.test.ts`, `TI/email-resolve.test.ts`, `TI/avaliacao-rh.test.ts`, `TU/mailer-retry.test.ts`; E2 | P | P | Candidatura recebida, mudança de etapa, aprovação/reprovação e encerramento têm notificações. PR #32: pool SMTP de até 2 conexões e log por momento/ID interno sem e-mail do destinatário. Modelos podem ser desativados; SMTP opcional; não há disparo direto ao concluir toda correção em grading.ts. Portanto não é correto afirmar cumprimento integral da obrigatoriedade original. ERS v2.0 descreve eventos SMTP e até 3 tentativas, sem evidência de entrega universal. |
| RN006 / MVP | Tentativa única de submissão por candidatura/desafio | `prisma/schema.prisma`, `S/code-test/session.ts` | `TI/code-test.test.ts`; E1/E2 | I | V | Constraint única; expiração usa último rascunho. Execuções visíveis antes da submissão são distintas de nova submissão. |
| RN007 / Desejável | Perfil único por e-mail | `prisma/schema.prisma`, `S/auth/register.ts`, `S/auth/config.ts` | `TI/auth.test.ts`, `TI/oauth-login.test.ts`; E1/E2 | I | P | Unicidade e normalização; confirmação de identidade do provedor necessária. |


## 5. Requisitos complementares por especificação

Foram identificados 156 requisitos FR/NFR numerados nas 11 specs, além da regra FR-G da spec 004. A cobertura é agrupada quando a mesma implementação atende vários identificadores. Os vínculos ERS abaixo são rastros de contribuição, não renumeração oficial. IDs históricos são mantidos para não esconder evolução do escopo. Quando a verificação é parcial, a coluna final explicita evidência ou lacuna; a validação integral requer os critérios de aceitação originais.


### 5.1 Spec 001 — Portal de candidatura

Fonte: [specs/001-portal-candidatura/spec.md](https://github.com/daviferreira-dev/CLTech/blob/66fa9eebb2cdfeecc40e2fa924322b2353f8f724/specs/001-portal-candidatura/spec.md). Os IDs desta tabela são locais à spec.


| ID(s) | Vínculo ERS | Síntese do requisito | I | V | Implementação / evidência / ressalva |
| --- | --- | --- | --- | --- | --- |
| FR-001; FR-003; FR-004; FR-007 | RF01; RN007; RNF01 | Cadastro candidato, associação por e-mail, credenciais inválidas, hash | I | P | `S/auth/register.ts`, `S/auth/config.ts`, `S/auth/credentials.ts`; `TI/auth.test.ts`, `TI/oauth-login.test.ts`. |
| FR-002 | RF01 | Cadastro/login por GitHub ou LinkedIn | I | P | `S/auth/config.ts`; GitHub e LinkedIn condicionados a configuração; `TI/oauth-login.test.ts`. |
| FR-005; FR-006; FR-008 | RF01; RN004 | Sessão, logout, destino por papel e guarda no servidor | I | P | `S/auth/session.ts`, `S/auth/redirect.ts`, `L/guards.ts`; `TI/session-orphan.test.ts`, `TI/lgpd-access.test.ts`, `TE/login.spec.ts`. |
| FR-009 | RF02 | Visualizar/editar dados básicos | P | P | `S/candidates/profile.ts`, `L/validation/profile.ts`, `TE/profile.spec.ts`; e-mail é somente leitura: schema de atualização não aceita e-mail e serviço só altera o nome em User. Divergência com FR-009. |
| FR-010; FR-011; FR-012; FR-013 | RF02 | Vínculos, coleta GitHub, indisponibilidade, sincronização | I | P | `S/candidates/external-accounts.ts`, `S/integrations/github.ts`; `TI/external-accounts.test.ts`; LinkedIn/Lattes como links (D9). |
| FR-014; FR-015 | RF02 | PDF/DOCX até 5MB e histórico de currículo vigente | I | V | `S/candidates/resume.ts`, `S/applications/apply.ts`; migration `20261119000000_indices_e_unicidade`; `TI/resume-upload.test.ts`, `TI/application-race.test.ts`; E1/E2. PR #32 testa uploads simultâneos e limite 429. PR #33: `TU/resume-pdf-fixture.test.ts`; #39: remoção seletiva, `TI/relato-testador.test.ts`. |
| FR-016; FR-017 | RNF01; RNF05; RN004 | Cifra seletiva e acesso autorizado | P | P | `S/crypto.ts`, `S/candidates/resume-access.ts`, `L/guards.ts`; `TI/lgpd-encryption.test.ts`, `TI/resume-access.test.ts`; redação genérica da cifra deve seguir ERS v1.1. |
| FR-018; FR-019; FR-020 | RF03 | Listagem pública, filtros, detalhe | I | P | `S/jobs/list.ts`, `S/jobs/detail.ts`, `A/(public)/vagas/`; `TE/application.spec.ts`, `TE/job-match.spec.ts`. |
| FR-021; FR-022; FR-024 | RF03; RN001; RN007 | Candidatura, unicidade e currículo obrigatório | I | V | `S/applications/apply.ts`, `prisma/schema.prisma`; `TI/application-race.test.ts`, `TI/evaluation-on-apply.test.ts`. |
| FR-023; FR-025 | RF03 | Retorno pós-login e acompanhamento das inscrições | I | P | `S/auth/redirect.ts`, `S/applications/list.ts`, `A/(candidate)/candidaturas/`; `TE/my-applications.spec.ts`, `TE/application.spec.ts`. |
| FR-026 | RF03; RN001 | Campo de compatibilidade inicialmente não calculado | H | V | Comportamento de Sprint 1 substituído pela triagem transacional (002 FR-037); `TI/evaluation-on-apply.test.ts`. |
| FR-027; FR-029 | RF03; RF04; RF05; RF06 | Entidades de etapas, avaliações, submissões e timestamps | I | V | `prisma/schema.prisma`, `S/applications/decision.ts`; inspeção de schema e migration; E2. |
| FR-028 | RN003 | Avaliações automáticas somente leitura/versionadas | I | V | Trigger de imutabilidade; `TI/evaluation-immutable.test.ts`; distinguir JobMatch recalculável. |
| FR-030; FR-031 | RNF04 | Interface 360/1280 e fluxo no navegador | I | P | `C/ui/`, `A/`, `playwright.config.ts`; E1 histórico, E2 E2E aprovado. |


### 5.2 Spec 002 — Painel de recrutamento

Fonte: [specs/002-painel-de-recrutamento/spec.md](https://github.com/daviferreira-dev/CLTech/blob/66fa9eebb2cdfeecc40e2fa924322b2353f8f724/specs/002-painel-de-recrutamento/spec.md). Os IDs desta tabela são locais à spec.


| ID(s) | Vínculo ERS | Síntese do requisito | I | V | Implementação / evidência / ressalva |
| --- | --- | --- | --- | --- | --- |
| FR-032 | RF02; RN001 | Extrair e cifrar texto do currículo | I | V | `S/candidates/resume.ts`, `S/matching/text-extract.ts`; `TI/lgpd-encryption.test.ts`, `TI/resume-upload.test.ts`. |
| FR-033 | RF03; RN001 | Score e justificativa por tecnologias | I | V | `S/matching/score.ts`, `S/matching/recompute.ts`; `TI/matching-score.test.ts`; 007 acrescenta tecnologias do perfil. |
| FR-034 | RF03; RNF03 | Recalcular nos gatilhos e não na leitura | P | V | `S/matching/recompute.ts`; `TI/matching-recompute.test.ts` comprova fallback na leitura e novos lotes de 10 com falha isolada; divergência D3 mantida. |
| FR-035 | RF03; RN004 | Exibir compatibilidade da vaga somente ao próprio candidato | I | P | `S/jobs/list.ts`, `S/jobs/detail.ts`; `TI/matching-recompute.test.ts`, `TE/job-match.spec.ts`. |
| FR-036 | RF03 | Orientar perfil quando sem currículo, distinto de score zero | P | P | `S/matching/recompute.ts`, `A/(public)/vagas/`; tecnologias do perfil podem permitir cálculo sem currículo (007); candidatura continua exigindo currículo. |
| FR-037 | RF03; RN001; RN003 | Avaliação transacional e imutável | I | V | `S/applications/apply.ts`; `TI/evaluation-on-apply.test.ts`, `TI/evaluation-immutable.test.ts`. |
| FR-038; FR-039; FR-040; FR-041; FR-042 | RF04; RN002 | Rascunho, seis tipos, validação, trava e ordenação | I | P | `S/jobs/builder.ts`, `C/recruiter/JobBuilder.tsx`; `TI/job-publish.test.ts`, `TI/job-lock.test.ts`, `TE/job-builder.spec.ts`. |
| FR-043; FR-044; FR-045; FR-046 | RF07 | Visão consolidada, recortes, métricas do funil, estado vazio | I | P | `S/jobs/dashboard.ts`, `S/jobs/overview.ts`; `TE/dashboard.spec.ts`, `TI/jobs-overview.test.ts`; 010 amplia indicadores. |
| FR-047 | RF08 | Relatório com perfil, score, currículo, contas e teste | I | P | `S/applications/detail.ts`, `S/code-test/report.ts`; `TE/application-detail.spec.ts`. |
| FR-048 | RF08; RF06 | Mensagem histórica enquanto o teste de código não existia | H | P | 005 implementa correção; hoje estado indisponível/pendente depende de etapa e infraestrutura; `TE/error-codes.spec.ts`. |
| FR-049; FR-050 | RF08; RN003 | Decisão com histórico/autor sem edição de score | I | V | `S/applications/decision.ts`; `TI/evaluation-decision-immutable.test.ts`, `TI/avaliacao-rh.test.ts`. |
| FR-051; FR-052; FR-053 | RF09 | Busca, agrupamento/histórico e nenhum resultado | I | P | `S/candidates/search.ts`, `A/(recruiter)/recrutamento/candidatos/`; `TE/candidate-search.spec.ts`. |
| FR-054 | RNF04 | Responsividade das telas do recrutador | I | P | `C/layout/`, `playwright.config.ts`; E1 histórico; E2 E2E aprovado. |


### 5.3 Spec 003 — Identidade visual

Fonte: [specs/003-identidade-visual/spec.md](https://github.com/daviferreira-dev/CLTech/blob/66fa9eebb2cdfeecc40e2fa924322b2353f8f724/specs/003-identidade-visual/spec.md). Os IDs desta tabela são locais à spec.


| ID(s) | Vínculo ERS | Síntese do requisito | I | V | Implementação / evidência / ressalva |
| --- | --- | --- | --- | --- | --- |
| FR-001; FR-002 | RNF04 | Tokens centralizados; nenhuma cor crua nas telas | P | NV | `A/globals.css`, `tailwind.config.ts`, `DESIGN.md`; design system presente, falta varredura completa de classes e literais. |
| FR-003; FR-004; FR-005 | RNF04 | AppShell, aria-current, quatro estados de lista e formulários acessíveis | I | P | `C/layout/`, `C/ui/States.tsx`, `C/ui/Field.tsx`; E1/E2; falta auditoria de todas as telas/teclado. |
| FR-006 | RNF04 | Preservar contratos de API na mudança visual | H | NV | Critério do diff da spec 003, não de todo o histórico posterior; não certificado nesta revisão. |
| FR-007 | RF02 | Preservar funções do perfil | I | P | `A/(candidate)/perfil/`, `S/candidates/`; `TE/profile.spec.ts`. |
| FR-008 | RNF04 | ConfirmDialog e navegação de retorno acessíveis | P | P | `C/ui/ConfirmDialog.tsx`, `C/layout/`; componente Breadcrumb específico não identificado na árvore; validar foco, Esc e nav rotulado. |
| FR-009; FR-010 | RF03; RNF04 | Estados e escala de match | I | P | `C/ui/Badge.tsx`, `A/(public)/vagas/`; `TE/job-match.spec.ts`; verificar escala/estados em todas as telas. |
| NFR-001; NFR-002 | RNF04 | Responsividade, contraste AA, foco e teclado | P | P | E1 histórico 360/1280; E2E atual aprovado; auditoria integral AA/teclado pendente. |
| NFR-003 | RNF04 | Sem dependências/runtime/webfont remota novas na intervenção | H | P | `package.json`, `A/fonts/`; fontes locais; escopo temporal da spec 003, não afirmação de nenhum pacote novo no projeto atual. |
| NFR-004 | RNF04 | Sem regressão de testes | I | V | E2: check e E2E aprovados no commit de referência. |
| NFR-005 | RNF04 | Reduced motion e transições ≤150ms | ? | NV | `A/globals.css`, `C/motion/Reveal.tsx`; houve PR #29 de transições. Revalidar durações, propriedades e reduced motion; não pressupor conformidade. |


### 5.4 Spec 004 — Fluxo funcional das telas

Fonte: [specs/004-fluxo-funcional-telas/spec.md](https://github.com/daviferreira-dev/CLTech/blob/66fa9eebb2cdfeecc40e2fa924322b2353f8f724/specs/004-fluxo-funcional-telas/spec.md). Os IDs desta tabela são locais à spec.


| ID(s) | Vínculo ERS | Síntese do requisito | I | V | Implementação / evidência / ressalva |
| --- | --- | --- | --- | --- | --- |
| FR-G; FR-101 | RF01; RN004 | Guarda de sessão e papel, retorno à origem | I | P | `L/guards.ts`, `S/auth/redirect.ts`, `src/middleware.ts`; `TI/session-orphan.test.ts`, `TI/lgpd-access.test.ts`, `TE/login.spec.ts`. |
| FR-102 | RF03; RF07; RF09 | Filtros, recortes e paginação na query string | I | P | `A/(public)/vagas/`, `A/(recruiter)/recrutamento/`; `TE/jobs-overview.spec.ts`, `TE/candidate-search.spec.ts`; correção de datas em 27/11. |
| FR-103; FR-104; FR-105; FR-106; FR-107 | RF02–RF09; RNF04 | Erros acionáveis, escrita sem duplo envio, confirmação, retorno e atualização de tela | I | P | `L/errors.ts`, `C/ui/ConfirmDialog.tsx`, `C/layout/`, `A/`; `TE/error-codes.spec.ts`, `TU/mensagens-de-erro.test.ts`, `TE/application-detail.spec.ts`; cobertura ponta a ponta atual pendente. |
| FR-108 | RN004; RN005; RNF05 | Não expor notas internas; exceção do retorno escrito pelo RH | I | P | `S/applications/list.ts`, `S/email/notify.ts`, `S/email/templates/rejected.ts`; `TI/avaliacao-rh.test.ts`; spec 011 ainda não aprovada/implementada. |
| FR-109 | RF03 | Tratamento dos cinco estados de match | I | P | `C/ui/Badge.tsx`, `A/(public)/vagas/`; `TE/job-match.spec.ts`. |
| FR-110 | RF02–RF09 | Preservar contratos na intervenção de fluxo | H | NV | Avaliar diff específico da spec, não alterações posteriores. |


### 5.5 Spec 005 — Teste técnico

Fonte: [specs/005-teste-tecnico/spec.md](https://github.com/daviferreira-dev/CLTech/blob/66fa9eebb2cdfeecc40e2fa924322b2353f8f724/specs/005-teste-tecnico/spec.md). Os IDs desta tabela são locais à spec.


| ID(s) | Vínculo ERS | Síntese do requisito | I | V | Implementação / evidência / ressalva |
| --- | --- | --- | --- | --- | --- |
| FR-201 | RF05; RF06; RN004 | Casos ocultos não expostos ao candidato; relatório RH autorizado | I | V | `S/code-test/session.ts`, `S/code-test/report.ts`; `TI/code-test.test.ts` (sandbox simulado); E1/E2. |
| FR-202 | RNF01; RNF05 | Cifra de rascunho e submissão | I | V | `S/code-test/session.ts`, `S/crypto.ts`; `TI/code-test.test.ts`, `TI/lgpd-encryption.test.ts`. |
| FR-203; FR-204; FR-206; FR-207 | RF05; RN006 | Guarda da candidatura, unicidade, relógio do servidor, teto de 20 execuções e uma simultânea | I | V | `S/code-test/session.ts`, `prisma/schema.prisma`; `TI/code-test.test.ts`; E1/E2. PR #32: `Candidate.codeRunStartedAt`, expiração 3 min, reserva condicional e devolução de crédito; HTTP fora da transação. |
| FR-205 | RF06 | Uma retentativa de infraestrutura | P | P | `S/code-test/grading.ts`; `MAX_GRADING_RETRIES=1`, mas `resumeIfStale` recoloca ERROR em fila e zera contador; não equivale a limite único vitalício. PR #32: orçamento de 240s por rodada; exceder orçamento devolve submissão à fila. `TI/code-test.test.ts`. |
| FR-208 | RNF06 | Contêiner descartável sem rede e com limites | P | B | `S/sandbox/index.ts`; Judge0 público documentado, configuração local não isolada não é validação; falta CT-RNF06 real. |
| FR-209 | RF06; RN003 | Nota não altera etapa/status | I | V | `S/code-test/grading.ts`, `S/applications/decision.ts`; `TI/code-test.test.ts`. |
| NFR-201 | RNF06 | VM acessível antes de correção | H | NV | Decisão de infraestrutura superada por Judge0 público, sem comprovação de VM própria; atualizar spec/ERS em revisão posterior. |
| NFR-202 | RF05; RF06 | Degradação em indisponibilidade | I | P | `S/code-test/grading.ts`, `S/code-test/session.ts`; `TI/code-test.test.ts`, `TE/error-codes.spec.ts`; falta teste integrado com serviço real. |
| NFR-203 | RNF04 | Design system e regras de fluxo | I | P | `A/(candidate)/desafios/`, `C/ui/`; auditoria visual/teclado pendente. |


### 5.6 Spec 006 — LGPD

Fonte: [specs/006-lgpd/spec.md](https://github.com/daviferreira-dev/CLTech/blob/66fa9eebb2cdfeecc40e2fa924322b2353f8f724/specs/006-lgpd/spec.md). Os IDs desta tabela são locais à spec.


| ID(s) | Vínculo ERS | Síntese do requisito | I | V | Implementação / evidência / ressalva |
| --- | --- | --- | --- | --- | --- |
| FR-301 | RNF05 | Persistir vínculo OAuth sem tokens | I | V | `S/auth/adapter.ts`, `prisma/scripts/006-limpa-tokens-oauth.sql`; `TI/lgpd-encryption.test.ts`; execução do script em produção não verificada. |
| FR-302; FR-303 | RNF01; RNF05 | Logs seguros e chaves de storage sem texto pessoal | I | P | `L/errors.ts`, `S/storage.ts`, `S/candidates/resume.ts`; `TI/lgpd-encryption.test.ts`, `TU/local-storage.test.ts`; auditar logs reais. |
| FR-304 | RNF01 | HSTS ≥1 ano e cabeçalhos | I | P | `next.config.ts`, `L/csp.ts`, `TU/security-hardening.test.ts`; confirmar cabeçalhos do deploy. |
| FR-305; FR-306 | RNF05 | Exportar dados e excluir conta do titular | I | V | `S/candidates/privacy.ts`, `A/api/me/data-export/`, `A/api/me/account/`; `TI/lgpd-rights.test.ts`; exclusão de objetos em melhor esforço. Extensão FR-909 pendente. |
| FR-307 | RNF05 | Aviso público de privacidade | I | P | `A/(public)/privacidade/page.tsx`; divulga Judge0 externo; verificar links e conteúdo atual. |
| NFR-301 | RNF04 | Telas de LGPD no design system e confirmação | I | P | `A/(candidate)/perfil/PrivacyCard.tsx`, `C/ui/ConfirmDialog.tsx`; E2E atual aprovado. |
| NFR-302 | RNF05 | Sem migration nesta intervenção; limpeza de tokens por script | H | P | `prisma/scripts/006-limpa-tokens-oauth.sql`; execução do script e diff histórico não certificados. |


### 5.7 Spec 007 — Perfil profissional completo

Fonte: [specs/007-perfil-completo/spec.md](https://github.com/daviferreira-dev/CLTech/blob/66fa9eebb2cdfeecc40e2fa924322b2353f8f724/specs/007-perfil-completo/spec.md). Os IDs desta tabela são locais à spec.


| ID(s) | Vínculo ERS | Síntese do requisito | I | V | Implementação / evidência / ressalva |
| --- | --- | --- | --- | --- | --- |
| FR-701; FR-702; FR-703 | RF02 | Campos profissionais, tabelas de listas, datas mês/ano e limites | I | P | `prisma/schema.prisma`, `prisma/migrations/20261021000000_profile_details/migration.sql`, `L/validation/profile.ts`; `TI/profile-details.test.ts`, `TU/profile-form.test.ts`. |
| FR-704; FR-705 | RF02 | PATCH/GET com blocos de perfil; substituição transacional | I | V | `S/candidates/profile.ts`, `S/candidates/profile-details.ts`; `TI/profile-details.test.ts`. PR #39: apresentação MM/AAAA; API YYYY-MM, `TU/profile-form.test.ts`, `TE/relato-testador.spec.ts`. |
| FR-706; FR-707 | RF02 | Sugestão de perfil pelo upload e extração estruturada | I | P | `S/candidates/resume.ts`, `S/candidates/resume-parse.ts`, `S/candidates/tech-catalog.ts`; `TU/resume-parse.test.ts`, `TI/resume-upload.test.ts`. |
| FR-708 | RF03; RN001 | Tecnologias do perfil integram score | I | V | `S/matching/recompute.ts`, `S/matching/score.ts`; `TI/matching-score.test.ts`, `TI/matching-recompute.test.ts`. |
| FR-709 | RNF05 | Exportar novos blocos do perfil | I | V | `S/candidates/privacy.ts`; `TI/profile-details.test.ts`, `TI/lgpd-rights.test.ts`. |
| FR-710 | RF08 | Perfil completo no relatório | I | P | `S/applications/detail.ts`, `A/(recruiter)/recrutamento/vagas/`; `TI/profile-details.test.ts`, `TE/application-detail.spec.ts`. |


### 5.8 Spec 009 — Avaliação padronizada pelo RH

Fonte: [specs/009-avaliacao-rh/spec.md](https://github.com/daviferreira-dev/CLTech/blob/66fa9eebb2cdfeecc40e2fa924322b2353f8f724/specs/009-avaliacao-rh/spec.md). Os IDs desta tabela são locais à spec.


| ID(s) | Vínculo ERS | Síntese do requisito | I | V | Implementação / evidência / ressalva |
| --- | --- | --- | --- | --- | --- |
| FR-901; FR-902; FR-903 | RF08; RN003 | Ficha por avaliador/etapa, critérios 1–5, edição na etapa atual, leitura pelo RH | I | V | `prisma/schema.prisma`, `L/interviewCriteria.ts`, `S/applications/interview-evaluation.ts`, `A/api/recruiter/applications/[id]/interview-evaluation/`; `TI/avaliacao-rh.test.ts`, `TU/interview-criteria.test.ts`. |
| FR-904; FR-905; FR-906 | RF08; RN005 | Categorias de reprovação, campos de motivo/retorno e motivo obrigatório | I | V | `prisma/migrations/20261107085410_avaliacao_rh/migration.sql`, `S/applications/decision.ts`, `S/jobs/closeStragglers.ts`; `TI/avaliacao-rh.test.ts`, `TI/job-close-on-approval.test.ts`. |
| FR-907; FR-907a | RN005; RNF01; RNF05 | Variáveis de e-mail, bloco de retorno e cifragem de textos | I | V | `L/emailMoments.ts`, `S/email/templates/rejected.ts`, `S/reencrypt.ts`; `TI/avaliacao-rh.test.ts`, `TI/email-resolve.test.ts`. |
| FR-908 | RF08 | Decisão em lote até 20, resultados individuais, trava avanço para entrevista | I | V | `S/applications/bulk-decision.ts`, `A/api/recruiter/jobs/[id]/applications/bulk-decision/`; `TI/avaliacao-rh.test.ts`. |
| FR-909 | RNF05 | Export ampliado de motivos, fichas e notas automáticas | N | NV | `S/candidates/privacy.ts` não seleciona/exporta esses campos; spec marca pendente de aval do orientador. Não confundir com export básico. |
| FR-909a | RNF05 | Aviso ao avaliador sobre acesso a dados | I | V | `A/(recruiter)/recrutamento/vagas/[id]/candidaturas/[applicationId]/InterviewEvaluationCard.tsx`; texto conferido no código. |
| FR-910 | RF08 | Relatório mostra motivo, retorno e histórico de fichas | I | P | `S/applications/detail.ts`, `A/(recruiter)/recrutamento/vagas/[id]/candidaturas/[applicationId]/ApplicationDetailView.tsx`, `InterviewEvaluationCard.tsx` (mesmo diretório); `TE/avaliacao-rh.spec.ts`. |


### 5.9 Spec 010 — Velocidade e indicadores

Fonte: [specs/010-velocidade-indicadores/spec.md](https://github.com/daviferreira-dev/CLTech/blob/66fa9eebb2cdfeecc40e2fa924322b2353f8f724/specs/010-velocidade-indicadores/spec.md). Os IDs desta tabela são locais à spec.


| ID(s) | Vínculo ERS | Síntese do requisito | I | V | Implementação / evidência / ressalva |
| --- | --- | --- | --- | --- | --- |
| FR-1001 | RF07 | Média de publicação até proposta, por vaga e período | I | V | `S/jobs/metrics.ts` (`getTimeToOffer`), `L/velocity.ts`; `TI/velocidade-indicadores.test.ts`, `TU/velocidade-indicadores.test.ts`. |
| FR-1002; FR-1003; FR-1004 | RF07 | Candidatos parados, limite comum, dashboard com dados | I | V | `S/jobs/stalled.ts`, `L/velocity.ts`, `S/jobs/dashboard.ts`, `A/api/recruiter/dashboard/`; `TI/velocidade-indicadores.test.ts`; função de configuração em vez de exigir nome literal de constante. |
| FR-1005 | RF07 | Resumo diário agrupado por recrutador, somente espera RH | I | V | `S/jobs/digest.ts`, `S/email/templates/recruiter-digest.ts`, `A/api/internal/recruiter-digest/`; `TI/recruiter-digest.test.ts`; entrega SMTP real não comprovada. |
| FR-1006; FR-1007 | RF07 | Agendamento e variáveis documentadas | I | P | `vercel.json` (11h UTC), `.env.example`, `docs/deploy-vercel.md`; cron depende de CRON_SECRET/configuração; não confirmado disparo real. |
| FR-1008 | RF07; objetivo empresarial | Referência externa e estudo de esforço | P | P | `docs/entregas/linha-de-base.md`: referência de 45 dias justificada como ponto médio; estudo com 20 currículos/5 soluções e dois avaliadores ainda sem medições. Não equivale à linha de base real da 3aq. |
| FR-1009 | RF07 | Rótulo configurável da referência no painel | I | P | `L/velocity.ts`, `A/(recruiter)/recrutamento/`; `TU/velocidade-indicadores.test.ts`, `TE/velocidade-indicadores.spec.ts` (E2E atual aprovado). |


### 5.10 Spec 011 — Candidato e transparência

Fonte: [specs/011-candidato-transparencia/spec.md](https://github.com/daviferreira-dev/CLTech/blob/66fa9eebb2cdfeecc40e2fa924322b2353f8f724/specs/011-candidato-transparencia/spec.md). Os IDs desta tabela são locais à spec.


| ID(s) | Vínculo ERS | Síntese do requisito | I | V | Implementação / evidência / ressalva |
| --- | --- | --- | --- | --- | --- |
| FR-1101 | RF03 | Desistência definitiva da candidatura | PL | NV | Rota withdraw e estado WITHDRAWN não identificados na main; especificação draft. |
| FR-1102; FR-1103; FR-1104 | RF03; RN005 | Modelo, serviços, rotas e interface de notificações internas | PL | NV | Notification e rotas/serviços correspondentes não identificados; e-mails já existem, mas não substituem este requisito. |
| FR-1105; FR-1106; FR-1108 | RF08; RNF05 | Pedido de revisão humana, resposta RH e exportação | PL | NV | ReviewRequest, rotas e card não identificados; decisão humana existente não equivale ao fluxo de revisão solicitado. |
| FR-1107; FR-1109; FR-1110 | RF03; RN004; RNF05 | Como avaliamos, emenda e lista de tecnologias encontradas por candidatura | PL | NV | Não identificada implementação completa conforme a spec; aprovação da emenda prevista. Match de vaga não é a justificativa da avaliação histórica. |


### 5.11 Spec 012 — Prazo de guarda dos dados

Fonte: [specs/012-prazo-de-guarda/spec.md](https://github.com/daviferreira-dev/CLTech/blob/66fa9eebb2cdfeecc40e2fa924322b2353f8f724/specs/012-prazo-de-guarda/spec.md). Os IDs desta tabela são locais à spec.


| ID(s) | Vínculo ERS | Síntese do requisito | I | V | Implementação / evidência / ressalva |
| --- | --- | --- | --- | --- | --- |
| FR-1201; FR-1202; FR-1203 | RNF05 | Constantes de retenção, atividade/aviso e estatísticas agregadas | PR | NV | Spec proposta; campos e tabela RetentionStat não identificados no schema atual. |
| FR-1204; FR-1205; FR-1206 | RNF05 | Varredura, agregação transacional e exclusão por prazo | PR | NV | Serviço de retenção não identificado. Exclusão por pedido do titular já existe (006), não prova exclusão automática. |
| FR-1207; FR-1208; FR-1209 | RNF05; RN005 | Aviso 30 dias antes, cron e flag RETENTION_ENFORCE | PR | NV | Não identificados template/rota/cron correspondentes; depende de aprovação de prazos. |
| FR-1210; FR-1211; FR-1212; FR-1213 | RNF05 | Data de descarte no export, política, logs e exclusão de papéis administrativos da rotina | PR | NV | Não identificada varredura; prazo de guarda formal pendente. |
| NFR-1201; NFR-1202 | RNF05 | Execução idempotente/limitada e sem exclusão antes de aprovação | PR | NV | Critérios de implementação futura; não declarar conforme enquanto rotina não existe. |


### 5.12 Complementos de implementação sem novo identificador formal

Identificação pelo nome da funcionalidade, commit/PR ou caminho. Os itens abaixo são extensões observadas, não novos IDs oficiais. Formalização no ERS e nas specs deverá ser aprovada separadamente.


| Complemento | Vínculo | Implementação | Teste / evidência | I | V |
| --- | --- | --- | --- | --- | --- |
| Recuperação e alteração de senha | RF01; RNF01 | `S/auth/password.ts`, `A/api/auth/password/`, `A/api/me/password/` | `TI/password-reset.test.ts`, `TE/password-reset.spec.ts`; [PR #13](https://github.com/daviferreira-dev/CLTech/pull/13); E2 | I | P |
| Foto do provedor OAuth e conexão automática GitHub | RF01; RF02 | `S/auth/avatar.ts`, `S/auth/config.ts`, `S/candidates/external-accounts.ts` | `TI/oauth-avatar.test.ts`, `TI/oauth-login.test.ts`, [PR #15](https://github.com/daviferreira-dev/CLTech/pull/15), [PR #7](https://github.com/daviferreira-dev/CLTech/pull/7) | I | P |
| Rate limit e proteção de credenciais | RF01; RNF01 | `S/auth/rate-limit.ts`, `S/auth/credentials.ts`, `prisma/migrations/20261030180000_rate_limit/migration.sql` | `TU/security-hardening.test.ts`, `TI/password-reset.test.ts`; E2 | I | P |
| Biblioteca de e-mails e configuração por etapa | RF04; RN005 | `S/email/library.ts`, `S/email/resolve.ts`, `L/emailMoments.ts`, `A/api/recruiter/email-templates/`, `S/jobs/builder.ts` | `TI/stage-email-template.test.ts`, `TI/email-resolve.test.ts`, `TE/email-templates.spec.ts`; [PR #12](https://github.com/daviferreira-dev/CLTech/pull/12) | I | P |
| Envio automático por eventos e retentativas SMTP | RF03; RF08; RN005 | `S/email/notify.ts`, `S/email/mailer.ts` | `TI/email-notifications.test.ts`, `TU/mailer-retry.test.ts`; [PR #23](https://github.com/daviferreira-dev/CLTech/pull/23); entrega real pendente | I | P |
| Entrevista com data/link | RF04; RF08 | `S/applications/decision.ts`, `prisma/migrations/20261026150000_stage_meeting/migration.sql`, `A/(recruiter)/recrutamento/vagas/[id]/candidaturas/[applicationId]/MeetingDialog.tsx` | `TE/application-detail.spec.ts`; não afirmar integração com calendário externo | I | P |
| Encerramento manual e automático de vaga | RF04; RF08 | `S/jobs/builder.ts`, `S/jobs/closeStragglers.ts`, `S/applications/decision.ts` | `TI/job-close-on-approval.test.ts`, `TI/avaliacao-rh.test.ts` | I | V |
| Visão geral das vagas, filtro e gargalos | RF07 | `S/jobs/overview.ts`, `A/(recruiter)/recrutamento/vagas/visao-geral/` | `TI/jobs-overview.test.ts`, `TE/jobs-overview.spec.ts`; [PR #11](https://github.com/daviferreira-dev/CLTech/pull/11) | I | P |
| JobPosting (dados estruturados) | RF03 | `L/jobPosting.ts`, `A/(public)/vagas/[id]/page.tsx` | `TU/job-posting.test.ts`; [PR #26](https://github.com/daviferreira-dev/CLTech/pull/26); indexação efetiva externa não comprovada | I | P |
| Perguntas sugeridas na ficha | RF08 | `L/interviewCriteria.ts`, `InterviewEvaluationCard.tsx` (ver FR-909a) | [PR #26](https://github.com/daviferreira-dev/CLTech/pull/26); `TU/interview-criteria.test.ts` | I | P |
| Fallback de compatibilidade na leitura | RF03; RNF03 | `S/matching/recompute.ts`, `S/jobs/list.ts`, `S/jobs/detail.ts` | `TI/matching-recompute.test.ts`; [PR #28](https://github.com/daviferreira-dev/CLTech/pull/28) | I | V |
| Correção com retomada após interrupção, expiração agendada | RF05; RF06 | `S/code-test/grading.ts`, `S/code-test/session.ts`, `vercel.json` | `TI/code-test.test.ts`; teste de sandbox real pendente | I | P |
| Tema escuro, fontes locais, transições, mensagens de erro | RNF04 | `A/globals.css`, `A/fonts/`, `C/ui/`, `C/motion/`, `L/errors.ts` | `TU/mensagens-de-erro.test.ts`, `TE/error-codes.spec.ts`; [PR #5](https://github.com/daviferreira-dev/CLTech/pull/5), [#21](https://github.com/daviferreira-dev/CLTech/pull/21), [#29](https://github.com/daviferreira-dev/CLTech/pull/29); auditoria visual pendente | I | P |
| CI, consistência schema, RLS, bloqueio migration destrutiva | RNF01; RNF05 | `.github/workflows/ci.yml`, `scripts/check-migrations.ts`, `scripts/migrate-production.mjs` | `TU/check-migrations.test.ts`; E2 (guarda de migrations novas não aplicável naquela execução); [PR #25](https://github.com/daviferreira-dev/CLTech/pull/25), [#27](https://github.com/daviferreira-dev/CLTech/pull/27) | I | P |
| Backup cifrado banco e currículos | RNF01; RNF02; RNF05 | `.github/workflows/backup-banco.yml`, `docs/incidente.md` | E4; restauração integral não comprovada; [PR #27](https://github.com/daviferreira-dev/CLTech/pull/27), [#30](https://github.com/daviferreira-dev/CLTech/pull/30) | I | P |
| Smoke periódico de produção | RNF02 | `.github/workflows/smoke-producao.yml` | E3; [PR #30](https://github.com/daviferreira-dev/CLTech/pull/30); não equivale a SLA | I | V |


### 5.13 Revisão incremental do PR #32 (30/11/2026)

[PR #32](https://github.com/daviferreira-dev/CLTech/pull/32) — [comparação 27/11 → 30/11](https://github.com/daviferreira-dev/CLTech/compare/3665dbf88c...bcbec20ffa). Os complementos abaixo não criam novos RFs oficiais. Evidência E2: check e E2E aprovados; testes específicos identificados, sem atribuir resultado individual não inspecionado.

| Alteração | RF/RNF/RN e FR associados | Código e testes | I | V | Limite |
|---|---|---|---|---|---|
| OAuth fechado por padrão; LinkedIn exige ID e secret; e-mail OAuth verificado | RF01, RNF01, RN007; 001 FR-002/003 | `S/auth/oauth-email.ts`, `S/auth/config.ts`, `TU/security-hardening.test.ts` | I | P | Provedores reais não verificados nesta revisão |
| Rate limit de upload (10) e sincronização (5) por 15 min/usuário; 429 | RF02, RNF01/03; 001 FR-010/013/014 | `S/auth/rate-limit.ts`, `S/candidates/resume.ts`, `S/candidates/external-accounts.ts`, `TI/resume-upload.test.ts`, `TI/external-accounts.test.ts` | I | V | Limites de aplicação, não teste de carga |
| Índices de consulta; unicidade parcial de currículo vigente e etapa aberta; saneamento sem apagar linhas | RF02, RF08, RNF03; 001 FR-015/029; 002 FR-049 | `prisma/schema.prisma`, `prisma/migrations/20261119000000_indices_e_unicidade/migration.sql`, `TI/resume-upload.test.ts`, `TI/decision-race.test.ts` | I | P | Aplicação em CI aprovada; guarda de migrations novas pulada nessa execução, produção não inspecionada |
| Decisão condicional transacional: uma decisão concorrente vence; outra recebe 409, sem segundo e-mail | RF08, RN003, RN005; 002 FR-049/050; 009 FR-908 | `S/applications/decision.ts`, `TI/decision-race.test.ts` | I | V | E-mail real não comprovado |
| Execução visível fora da transação; trava persistente expira em 3 min; crédito reservado e devolvido em falha | RF05, RNF03; 005 FR-207 | `S/code-test/session.ts`, `prisma/schema.prisma`, `TI/code-test.test.ts` | I | V | Orçamento 90s; maxDuration 120s; não prova SLA ou isolamento real |
| Correção com orçamento 240s; reenfileiramento se exceder; timeout HTTP 30s; rotas de correção maxDuration 300s | RF06, RNF03/06; 005 FR-205/208, NFR-202 | `S/code-test/grading.ts`, `S/sandbox/index.ts`, `A/api/me/applications/[id]/code-test/`, `TI/code-test.test.ts`, `docs/deploy-vercel.md` | I | P | Fluid compute necessário; não garante 5 min totais nem 10s por submissão; retentativa por rodada |
| Recálculo em lotes de 10 e falha isolada; logs em vez de falhas silenciosas | RF03, RF04, RNF03; 002 FR-034, 007 FR-708 | `S/matching/recompute.ts`, `S/jobs/builder.ts`, `TI/matching-recompute.test.ts` | I | V | Sem teste de carga; divergência do cálculo na leitura mantida |
| Pool SMTP até 2 conexões; contexto de falha por momento e ID interno, sem e-mail do destinatário | RN005, RNF05; 006 FR-302 | `S/email/mailer.ts`, `S/email/notify.ts`, `TU/mailer-retry.test.ts` | I | P | Sem entrega real comprovada; não torna feedback obrigatório |
| CI Ubuntu 24.04 e orientação de não executar seed em produção | RNF04, RNF01; 003 NFR-004 | `.github/workflows/ci.yml`, `docs/deploy-vercel.md`; E2 | I | V | E2E aprovado; não comprova todas as metas de acessibilidade ou desempenho |

### 5.14 Alterações integradas nos PRs #33 e #39

As alterações abaixo estão integradas à main; E2 confirma a aprovação das suítes e migrations no commit final. Vinculam-se aos requisitos existentes e não recebem IDs oficiais novos.

| PR | Alteração | RF/RNF/RN e FR | Código / evidência na main | Integração / validação |
|---|---|---|---|---|
| #33 | RLS habilitado em todas as tabelas listadas, inclusive `_prisma_migrations`; verificação SQL no CI após migrate | RNF01, RNF05, RN004; 001 FR-016, 006 SC-302 | `prisma/migrations/20261123000000_rls_todas_as_tabelas/migration.sql`, `.github/workflows/ci.yml` | INTEGRADO; E2 (CI final) e E7 histórico; sem políticas por linha, app usa dono da tabela; não substituir guardas de autorização |
| #33 | Campo rotulado e alvos de toque ajustados; melhorias em componentes e telas | RNF04; 003 FR-005, NFR-002 | `C/ui/FileDropzone.tsx`, `C/ui/Badge.tsx`, `A/(recruiter)/recrutamento/candidatos/CandidateSearch.tsx`, `A/(recruiter)/recrutamento/vagas/visao-geral/VisaoGeralVagas.tsx` | INTEGRADO; E2 e E7 histórico; sem auditoria completa WCAG ou leitor de tela |
| #33 | PDF de fixture com texto real, extração de competências e telefone | RF02, RN001; 001 FR-014, 002 FR-032, 007 FR-706/707 | `tests/e2e/fixtures/cv-valido.pdf`, `TU/resume-pdf-fixture.test.ts`, `S/matching/text-extract.ts`, `S/candidates/resume-parse.ts` | INTEGRADO; E2; teste presente; não comprova toda variedade de PDF/DOCX |
| #33 | Remoção de Tabs sem uso, tipos e AI_SERVICE_URL; ajuste da spec 003 e arquitetura | RNF04, RN001; 003 NFR-003 | `C/ui/Tabs.tsx` (removido da main; referência histórica), `.env.example`, `services/ai/README.md`, `specs/003-identidade-visual/spec.md` | INTEGRADO; E2; sem mudança do motor determinístico |
| #39 | Datas exibidas como MM/AAAA e convertidas para YYYY-MM na API, com exemplo de formato | RF02; 007 FR-703/704 | `L/profile-form.ts`, `A/(candidate)/perfil/ProfileListEditors.tsx`, `A/(candidate)/perfil/ProfileForm.tsx`, `L/validation/profile.ts`; `TU/profile-form.test.ts`, `TE/relato-testador.spec.ts` | INTEGRADO; E2 e E9 histórico; contrato de datas preservado |
| #39 | Excluir apenas rascunho sem candidatura, com confirmação; impedir exclusão em cascata de candidatura | RF04; 004 FR-105; RN004 | `S/jobs/builder.ts`, `A/api/recruiter/jobs/[id]/route.ts`, `C/recruiter/JobBuilder.tsx`, `TI/relato-testador.test.ts`, `TE/relato-testador.spec.ts` | INTEGRADO; E2; testes incluem 404, publicada/encerrada, rascunho com candidatura |
| #39 | Reabrir vaga encerrada, se não arquivada nem com todas as posições preenchidas; preservar reprovações anteriores; não notificar ao reabrir | RF04, RF08, RN003, RN005 | `S/jobs/builder.ts`, `A/api/recruiter/jobs/[id]/reopen/route.ts`, `A/(recruiter)/recrutamento/vagas/JobsManagerList.tsx`, `TI/relato-testador.test.ts`, `TE/relato-testador.spec.ts` | INTEGRADO; E2; testes presentes e suíte aprovada; sem nova aprovação de requisito oficial |
| #39 | Arquivar/desarquivar vaga encerrada; filtro de arquivadas; preservar updatedAt para indicadores | RF04, RF07; RNF03 | `prisma/migrations/20261130120000_job_archived_at/migration.sql`, `prisma/schema.prisma`, `S/jobs/builder.ts`, `S/jobs/dashboard.ts`, `S/jobs/overview.ts`, `A/api/recruiter/jobs/[id]/archive/route.ts`, `A/api/recruiter/jobs/route.ts`, `TI/relato-testador.test.ts`, `TE/relato-testador.spec.ts` | INTEGRADO; E2; migration aditiva aplicada no CI final junto com PR #33 |
| #39 | Remover currículo: versões sem candidatura são apagadas; versões em candidatura mantidas e desmarcadas como vigentes; falha de Storage informada | RF02, RNF05; 001 FR-015/017; 006 FR-306 (distinto de exclusão integral de conta) | `S/candidates/resume.ts`, `S/storage.ts`, `A/api/me/resume/route.ts`, `TI/relato-testador.test.ts`, `TE/relato-testador.spec.ts` | INTEGRADO; E2 e E9 histórico; falha de Storage pode deixar objeto cifrado órfão, sem afirmar eliminação completa |
| #39 | Recálculo sem currículo e remoção do match quando não há sinal; candidatura concorrente à remoção recebe RESUME_REQUIRED se referência sumiu | RF03, RN001; 001 FR-024, 002 FR-034/036, 007 FR-708 | `S/matching/recompute.ts`, `S/applications/apply.ts`, `S/candidates/resume.ts`, `TI/relato-testador.test.ts` | INTEGRADO; E2; preservar avaliações históricas; CI final aprovado com PR #32 integrado |

## 6. Casos de uso (UC)

Fonte: [diagrama do candidato](https://github.com/daviferreira-dev/CLTech/blob/66fa9eebb2cdfeecc40e2fa924322b2353f8f724/docs/diagramas/Casos_de_Uso_1_Candidato.puml), [diagrama do recrutamento](https://github.com/daviferreira-dev/CLTech/blob/66fa9eebb2cdfeecc40e2fa924322b2353f8f724/docs/diagramas/Casos_de_Uso_2_Recrutamento.puml), [nota de revisão](https://github.com/daviferreira-dev/CLTech/blob/66fa9eebb2cdfeecc40e2fa924322b2353f8f724/docs/diagramas/LEIA-ME.md). Os diagramas vigentes na main não possuem IDs numéricos: UC01–UC30 são **identificadores propostos exclusivamente para esta matriz**, atribuídos originalmente na ordem dos diagramas de 24/10 e preservados após a atualização do #38, unificando Realizar Login e Calcular Percentual de Match, repetidos nos dois. Não são alterações nos diagramas oficiais. O ator Administrador é uma especialização de Recrutador; “Sistema (IA)” é a denominação do diagrama para rotinas automatizadas, não um LLM independente.

`I` e `V` seguem a legenda da seção 1. Casos derivados de include/extend mantêm o ator beneficiário ou executor indicado no diagrama; não implica acesso direto a uma rota autônoma.


| ID proposto | Caso de uso (nome do diagrama) | Ator / fluxo | Vínculo | I | V | Evidência principal / limite |
| --- | --- | --- | --- | --- | --- | --- |
| UC01 | Realizar Cadastro | Candidato | RF01; RN007 | I | P | `S/auth/register.ts`, `TI/auth.test.ts` |
| UC02 | Realizar Login | Candidato; Recrutador; Administrador | RF01; RN004 | I | P | `S/auth/config.ts`, `TE/login.spec.ts` |
| UC03 | Realizar Login via OAuth | Candidato / extensão de login e cadastro | RF01; RN007 | I | P | `S/auth/config.ts`, `TI/oauth-login.test.ts`; LinkedIn condicionado a provedor |
| UC04 | Gerenciar Perfil | Candidato | RF02 | I | P | `S/candidates/profile.ts`, `TI/profile-details.test.ts` |
| UC05 | Anexar Currículo | Candidato / extensão de perfil; incluído na candidatura | RF02; RF03 | I | V | `S/candidates/resume.ts`, `TI/resume-upload.test.ts` |
| UC06 | Conectar Contas Externas | Candidato / extensão de perfil | RF02 | I | P | `S/candidates/external-accounts.ts`, `TI/external-accounts.test.ts` |
| UC07 | Buscar Vagas | Candidato/visitante | RF03 | I | P | `S/jobs/list.ts`, `TE/job-match.spec.ts` |
| UC08 | Filtrar Vagas | Candidato/visitante / extensão de busca | RF03 | I | P | `A/(public)/vagas/`, `TE/application.spec.ts` |
| UC09 | Visualizar Detalhe da Vaga | Candidato/visitante | RF03 | I | P | `S/jobs/detail.ts`, `TE/job-match.spec.ts` |
| UC10 | Candidatar-se à Vaga | Candidato | RF03; RN001; RN007 | I | V | `S/applications/apply.ts`, `TI/application-race.test.ts`, `TI/evaluation-on-apply.test.ts` |
| UC11 | Iniciar Pipeline | Fluxo da candidatura | RF03; RF04 | I | V | `S/applications/apply.ts`, `TI/evaluation-on-apply.test.ts` |
| UC12 | Acompanhar Candidaturas | Candidato | RF03; RN005 | I | P | `S/applications/list.ts`, `TE/my-applications.spec.ts` |
| UC13 | Realizar Teste de Código | Candidato | RF05; RNF06 | I | P | `S/code-test/session.ts`, `TI/code-test.test.ts`; sandbox real pendente |
| UC14 | Submeter Solução | Candidato / incluído no teste | RF05; RN006 | I | V | `S/code-test/session.ts`, `TI/code-test.test.ts` |
| UC15 | Exportar Meus Dados (LGPD) | Candidato | RNF05; 006 FR-305; 007 FR-709 | I | P | `S/candidates/privacy.ts`, `TI/lgpd-rights.test.ts`; FR-909 ausente |
| UC16 | Excluir Conta (LGPD) | Candidato | RNF05; 006 FR-306 | I | V | `S/candidates/privacy.ts`, `TI/lgpd-rights.test.ts`; storage em melhor esforço |
| UC17 | Ler e Triar Currículos | Sistema (IA) / incluído na candidatura | RF02; RF03; RN001 | I | V | `S/matching/score.ts`, `TI/evaluation-on-apply.test.ts` |
| UC18 | Calcular Percentual de Match | Sistema (IA) / busca e publicação | RF03; RF04; RN003 | I | V | `S/matching/recompute.ts`, `TI/matching-recompute.test.ts`; divergência FR-034 |
| UC19 | Corrigir Teste e Gerar Relatório | Sistema (IA) / incluído na submissão | RF06; RN003; RNF06 | I | P | `S/code-test/grading.ts`, `S/code-test/report.ts`, `TI/code-test.test.ts` com sandbox falso |
| UC20 | Enviar E-mails do Processo (anteriormente Enviar Feedback ao Candidato) | Sistema (IA) | RN005; RF03; RF08 | P | P | `S/email/notify.ts`, `TI/email-notifications.test.ts`; relação include a partir da correção não corresponde a disparo direto atual |
| UC21 | Criar Vaga | Recrutador/Admin | RF04 | I | P | `S/jobs/builder.ts`, `TE/job-builder.spec.ts` |
| UC22 | Configurar Pipeline | Recrutador/Admin / incluído em criar vaga | RF04; RN002 | I | P | `S/jobs/builder.ts`, `TI/job-publish.test.ts`, `TI/job-lock.test.ts` |
| UC23 | Publicar Vaga | Recrutador/Admin / extensão de criar vaga | RF04; RN002 | I | V | `S/jobs/builder.ts`, `TI/job-publish.test.ts` |
| UC24 | Visualizar Painel de Recrutamento | Recrutador/Admin | RF07 | I | P | `S/jobs/dashboard.ts`, `TI/velocidade-indicadores.test.ts`, `TE/dashboard.spec.ts` |
| UC25 | Analisar Perfil do Candidato | Recrutador/Admin | RF08; RN004 | I | P | `S/applications/detail.ts`, `TE/application-detail.spec.ts` |
| UC26 | Visualizar Relatório | Recrutador/Admin / incluído na análise | RF06; RF08; RN004 | I | P | `S/code-test/report.ts`, `S/applications/detail.ts`; `TE/application-detail.spec.ts` |
| UC27 | Registrar Decisão | Recrutador/Admin / incluído na análise | RF08; RN003 | I | V | `S/applications/decision.ts`, `TI/evaluation-decision-immutable.test.ts`, `TI/avaliacao-rh.test.ts` |
| UC28 | Buscar Candidatos | Recrutador/Admin | RF09 | I | P | `S/candidates/search.ts`, `TE/candidate-search.spec.ts` |
| UC29 | Visualizar Histórico | Recrutador/Admin / extensão da busca | RF09 | I | P | `S/candidates/search.ts`, `TE/candidate-search.spec.ts` |
| UC30 | Convidar para Nova Vaga | Recrutador/Admin / extensão da busca | RF09; RN005 | P | NV | `A/(recruiter)/recrutamento/candidatos/CandidateSearch.tsx`; o diagrama descreve link para vagas, o link aponta para `/recrutamento/vagas`, sem operação de envio de convite identificada. |


### 6.1 Rastreabilidade reversa RF → UC

| RF | Casos de uso relacionados |
|---|---|
| RF01 | UC01, UC02, UC03 |
| RF02 | UC04, UC05, UC06, UC17 |
| RF03 | UC05, UC07–UC12, UC17, UC18, UC20 |
| RF04 | UC11, UC18, UC21–UC23 |
| RF05 | UC13, UC14 |
| RF06 | UC19, UC26 |
| RF07 | UC24 |
| RF08 | UC20, UC25–UC27 |
| RF09 | UC28–UC30 |

UC15 e UC16 vinculam-se diretamente ao RNF05 e aos FRs da spec 006/007, sem novo RF oficial. Todos os nove RFs possuem pelo menos um caso de uso relacionado. Outros vínculos transversais constam na tabela anterior.

### 6.2 Extensões dos diagramas integradas (PR #38)

Fontes integradas: [Candidato](https://github.com/daviferreira-dev/CLTech/blob/66fa9eebb2cdfeecc40e2fa924322b2353f8f724/docs/diagramas/Casos_de_Uso_1_Candidato.puml), [Recrutamento](https://github.com/daviferreira-dev/CLTech/blob/66fa9eebb2cdfeecc40e2fa924322b2353f8f724/docs/diagramas/Casos_de_Uso_2_Recrutamento.puml). As fontes contêm 22 casos de uso no candidato e 20 no recrutamento, com Login e Match comuns: 40 casos distintos. UC01–UC30 são mantidos; UC20 passa a corresponder a **Enviar E-mails do Processo** no diagrama vigente, e o novo caso de recebimento é separado. UC31–UC40 são identificadores locais propostos, não IDs oficiais dos diagramas. Os casos recebem I/V do código vigente; os diagramas estão integrados.

| ID proposto | Caso de uso no PR #38 | Ator / vínculo | Código e verificação na main | I | V |
|---|---|---|---|---|---|
| UC31 | Executar Testes Visíveis | Candidato; RF05; 005 FR-207 | `S/code-test/session.ts`, `TI/code-test.test.ts`; sandbox simulado | I | P |
| UC32 | Recuperar e Alterar Senha | Candidato/usuário; RF01 | `S/auth/password.ts`, `TI/password-reset.test.ts`, `TE/password-reset.spec.ts` | I | P |
| UC33 | Receber E-mails do Processo | Candidato; RN005, RF03, RF08 | `S/email/notify.ts`, `TI/email-notifications.test.ts`; SMTP real não provado | I | P |
| UC34 | Encerrar Vaga | Recrutador/Admin; RF04, RF08 | `S/jobs/builder.ts`, `S/jobs/closeStragglers.ts`, `TI/job-close-on-approval.test.ts` | I | V |
| UC35 | Ver Visão Geral das Vagas | Recrutador/Admin; RF07 | `S/jobs/overview.ts`, `TI/jobs-overview.test.ts`, `TE/jobs-overview.spec.ts` | I | P |
| UC36 | Gerenciar Catálogo de Desafios | Admin cria/edita; recrutador consulta; RF04, RF05 | `S/code-test/challenges.ts`, `TI/lgpd-access.test.ts` | I | P |
| UC37 | Gerenciar Modelos de E-mail | Recrutador/Admin; RF04, RN005 | `S/email/library.ts`, `TI/stage-email-template.test.ts`, `TE/email-templates.spec.ts` | I | P |
| UC38 | Preencher Ficha de Entrevista | Recrutador/Admin; RF08; 009 FR-901–903 | `S/applications/interview-evaluation.ts`, `TI/avaliacao-rh.test.ts` | I | V |
| UC39 | Marcar Reunião | Recrutador/Admin; RF08 | `S/applications/decision.ts`, `TE/application-detail.spec.ts`; sem integração externa de calendário comprovada | I | P |
| UC40 | Decidir em Lote | Recrutador/Admin; RF08; 009 FR-908 | `S/applications/bulk-decision.ts`, `TI/avaliacao-rh.test.ts` | I | V |

**Ajustes de relação no diagrama vigente:** a execução visível estende o teste; a candidatura inclui o evento de e-mail, assim como decisão e encerramento no diagrama de recrutamento. A associação antiga da correção ao envio direto de feedback deixa de aparecer. Essas relações representam o fluxo conceitual, não garantem SMTP obrigatório (modo OFF e falhas continuam possíveis). O catálogo é consultável pelo recrutador, mas mutação é administrativa; a generalização de ator não substitui a guarda de API. UC30 continua sendo só atalho. O ERS v2.0 e as figuras integradas pelo #38 ainda devem ser comparados no documento binário.

| RF | Extensão da rastreabilidade reversa da §6.1 |
|---|---|
| RF01 | UC32 |
| RF03 | UC33 |
| RF04 | UC34, UC36, UC37 |
| RF05 | UC31, UC36 |
| RF07 | UC35 |
| RF08 | UC33, UC34, UC38–UC40 |

### 6.3 Casos adicionais ainda não refletidos no UML vigente

| Caso adicional (não numerado) | Ator | Vínculo | Situação |
|---|---|---|---|
| Remover currículo do perfil | Candidato | RF02, RNF05 | I — PR #39 integrado; E2; §5.14 |
| Excluir rascunho sem candidatura | Recrutador/Admin | RF04 | I — PR #39 integrado; E2; §5.14 |
| Reabrir vaga encerrada | Recrutador/Admin | RF04, RF08 | I — PR #39 integrado; E2; §5.14 |
| Arquivar/desarquivar vaga encerrada | Recrutador/Admin | RF04, RF07 | I — PR #39 integrado; E2; §5.14 |
| Visualizar indicadores de velocidade, candidatos parados; receber resumo diário | Recrutador/Admin; Sistema (envio) | RF07 | I na main, spec 010; UC24/35 cobrem visão geral, sem caso separado no UML; SMTP real pendente |
| Desistir, receber aviso interno, pedir revisão humana | Candidato; Recrutador/Admin | RF03, RF08, RNF05 | PL — spec 011 |
| Avisar e eliminar dados por prazo | Sistema | RNF05 | PR — spec 012 |

Os quatro fluxos do PR #39 devem entrar nos diagramas/ERS em revisão própria em revisão documental separada, mediante aprovação. Não foram inventados novos RFs.


## 7. Casos de teste, critérios e evidências de aceitação


| Caso do ERS | Vínculo | Procedimento / referência | Resultado comprovado e pendência |
| --- | --- | --- | --- |
| CT001 | RF01; RN007 | `TI/auth.test.ts`, `TE/auth.spec.ts` — cadastro com dados válidos | E1 histórico e E2 check/E2E aprovados; CI final aprovado. |
| CT002 | RF04; RN002 | `TI/job-publish.test.ts`, `TE/job-builder.spec.ts` — publicação com campos obrigatórios | E1 e E2 check; E2E atual aprovado. |
| CT-RNF01 | RNF01 | `TI/lgpd-encryption.test.ts`, `TI/auth.test.ts`, `TU/security-hardening.test.ts`; inspeção manual de HTTPS/cabeçalhos e cifra em deploy | Parcial: E2; E3 prova respostas HTTPS de rotas testadas, não auditoria integral. |
| CT-RNF02 | RNF02 | Relatório de disponibilidade no horário comercial e janela de manutenção simulada; `.github/workflows/smoke-producao.yml` | Parcial: E3; não há série de uptime que comprove 95% e comunicação 24h/duração ≤2h. |
| CT-RNF03 | RNF03 | Teste de carga em `/vagas` e `/recrutamento` com 50 usuários; medir ≤3s; medir submissão → relatório ≤5min | Não verificado integralmente: `TI/matching-recompute.test.ts` não é teste de carga; `TI/code-test.test.ts` usa sandbox simulado. |
| CT-RNF04 | RNF04 | Playwright 360/1280, auditoria WCAG A e carregamento inicial <2s | Parcial: E1 histórico, E2 E2E aprovado; Lighthouse/teclado atuais pendentes. |
| CT-RNF05 | RNF05; RN004 | `TI/lgpd-access.test.ts`, `TI/lgpd-encryption.test.ts`, `TI/lgpd-rights.test.ts`, `TI/resume-access.test.ts`; inspeção HTTPS e banco | Parcial: E2 check; expansão FR-909 e retenção não verificadas; não declarar conformidade legal plena. |
| CT-RNF06 | RNF06 | Validar isolamento e limites em sandbox real autorizado, ambiente de teste isolado, com registro de execução e duração por submissão | Bloqueado para comprovação nesta revisão: serviço/configuração real não acessados; mock e local não provam isolamento nem 10s totais. |


### 7.1 Critérios de sucesso das specs

Foram identificados 39 critérios SC numerados. Os critérios SC também usam namespace por spec. Resultados abaixo são avaliações de evidência, não novos resultados de execução. Os critérios que se referem a uma sprint ou diff histórico não devem ser reinterpretados como restrições permanentes a todas as mudanças do projeto.


| Spec / SC | Critério sintetizado | Situação / evidência |
| --- | --- | --- |
| 001 SC-001, SC-002 | Cadastro até candidatura <8 min; ≥95% conclusão com ≥10 pessoas | NV — não há cronometragem/estudo de usuários identificado. |
| 001 SC-003, SC-004 | Sem duplicidade concorrente e unificação por e-mail | V/P — `TI/application-race.test.ts`, `TI/auth.test.ts`, `TI/oauth-login.test.ts`; fluxo externo depende de provedor. |
| 001 SC-005 | Listagem/perfil ≤3s com 50 pessoas | NV — teste de carga pendente. |
| 001 SC-006, SC-007 | Fluxo 360/1280 e restrição a dados de terceiros | P — E1 histórico; E2 check de acesso, E2E atual aprovado. |
| 001 SC-008 | Falha GitHub não bloqueia candidatura | P — `TI/external-accounts.test.ts`, `S/applications/apply.ts`; não há ensaio real nesta revisão. |
| 001 SC-009 | 100% das inscrições pelo portal em demonstração | NV — sem medição de adoção real/demonstração completa. |
| 002 SC-010 | Criar e publicar vaga em menos de 5 min | NV — sem cronometragem de usuários. |
| 002 SC-011 | Publicação incompleta impossível | V — `TI/job-publish.test.ts`. |
| 002 SC-012 | Compatibilidade em todas as vagas para candidato com currículo | P — `TI/matching-recompute.test.ts`; falhas de extração e perfil sem sinais devem ser consideradas. |
| 002 SC-013 | Painel/listagem ≤3s com 50 usuários | NV — CT-RNF03 pendente. |
| 002 SC-014 | Score imutável em todas as vias | V/P — trigger e testes de Evaluation; cache JobMatch é recalculável; revisar redação absoluta. |
| 002 SC-015 | Histórico agrupado de múltiplas candidaturas | P — `TE/candidate-search.spec.ts`; E2E atual aprovado. |
| 003 SC-001 | Sem classes cruas e todas as rotas no design system | NV — varredura completa não realizada. |
| 003 SC-002, SC-005 | Fluxos em 360/768/1280 e teclado integral | P — E1 histórico 360/1280; 768/teclado atuais pendentes. |
| 003 SC-003 | Lint, unit/integration e E2E verdes | V — E2 check e E2E aprovados. |
| 003 SC-004 | Nenhum backend/schema alterado pela intervenção visual | NV — requer diff isolado da spec 003. |
| 004 SC-101, SC-102 | Fluxos completos candidato/recrutador só pela interface | P — E1 histórico, E2E atual aprovado. |
| 004 SC-103 | Cada código de erro com cenário e E2E | P — `TE/error-codes.spec.ts`, `TU/mensagens-de-erro.test.ts`; cobertura exaustiva não confirmada. |
| 004 SC-104, SC-105 | Saídas acionáveis e estado de filtros reproduzível | P — `TE/jobs-overview.spec.ts`, `TE/candidate-search.spec.ts`; auditoria total pendente. |
| 004 SC-106 | Testes verdes e diff da intervenção sem backend/schema | P — E2 check aprovado; E2E aprovado; diff específico pendente. |
| 005 SC-201 | Teste de código até Evaluation sem intervenção manual | P — `TI/code-test.test.ts` com mock; sandbox real pendente. |
| 005 SC-202, SC-203, SC-204 | Submissão única, sigilo de casos ocultos e expiração | V — `TI/code-test.test.ts`; E2 check. |
| 005 SC-205 | Uma única retentativa em falha de sandbox | P — `TI/code-test.test.ts`; recuperação posterior redefine contador; revisar limite absoluto. |
| 006 SC-301 | Três passos CT-RNF05 automatizados | P — testes de acesso/cifra; HTTPS em produção não auditado integralmente. |
| 006 SC-302, SC-303 | Rotas novas cobertas pela matriz de acesso; eliminação no banco | V — `TI/lgpd-access.test.ts`, `TI/lgpd-rights.test.ts`; storage em melhor esforço. |
| 006 SC-304 | D1 resolvido e L8 incorporado | P — cópia ERS v1.1 distingue campos de identidade; documento de divergências mantém ação antiga; confirmar versão binária. |
| 007 — testes da spec | Persistência de perfil, parsing, match e export | P — FR-701–710 em §5.7. |
| 009 — testes da spec | Ficha, motivo/retorno, cifra, lote, export | P — FR-901–910 em §5.8; FR-909 pendente. |
| 010 — testes da spec | Métricas, candidatos parados, resumo e referência | P — FR-1001–1009 em §5.9; E2E atual aprovado; estudo de esforço ainda pendente. |
| 011 — testes planejados | Desistência, notificações, revisão, transparência | NV — não implementados segundo árvore/schema da main. |
| 012 SC-1201, SC-1202, SC-1203, SC-1204 | Eliminação por prazo, aviso obrigatório, estatísticas anônimas, consistência dos prazos | NV — proposta ainda não implementada. |


### 7.2 Plano mínimo de revalidação antes da entrega

| Prioridade | Ação | Critério de aceite |
|---|---|---|
| Concluída | Revalidar E2E após correção do runner | E2: CI de 30/11 aprovado; manter evidência e reexecutar após futuras alterações |
| Alta | Validar Judge0 em ambiente autorizado de testes | Relatório de execução real, isolamento e tempo por submissão; documentar eventual não atendimento ao RNF06 |
| Alta | Conferir feedback obrigatório e export ampliado | Registrar aceitação de alteração de escopo ou comprovar requisitos; não atribuir verde por SMTP existente |
| Alta | Revisar ERS versionado e aprovações de divergências | Correspondência textual com versão oficial, decisão do orientador para D4 e escopos alterados |
| Média | Medir carga, desempenho da home e acessibilidade | Evidência dos limiares do CT-RNF03/04; não substituir medição por smoke |
| Média | Obter série de uptime/registro de manutenção e testar restauração de backup | Evidências de RNF02, comunicação e recuperação isolada |
| Média | Executar estudo de esforço conforme linha-de-base | 100 registros esperados, resultados, concordância com gabarito e limites; não confundir com tempo real de contratação |

Nenhuma execução ou correção de infraestrutura foi disparada por esta atualização documental.


### 7.3 Evidências históricas do PR #36 e impacto nos RNFs

O [relatório Sprint 3](https://github.com/daviferreira-dev/CLTech/blob/66fa9eebb2cdfeecc40e2fa924322b2353f8f724/docs/entregas/Sprint3_Relatorio_Testes.md) e [medicoes.json](https://github.com/daviferreira-dev/CLTech/blob/66fa9eebb2cdfeecc40e2fa924322b2353f8f724/docs/entregas/evidencias-sprint3/medicoes.json) são de execução local em Windows 11, Node 24.13, pnpm 12, PostgreSQL 16 e Mailpit em Docker, build de produção, commit `3665dbf`. O PR #36 está integrado; seus números continuam vinculados ao commit medido. Os dados são evidência histórica identificada, não resultados do código pós-merge de todos os PRs.

| Indicador / requisito | Evidência documentada (E6) | Limite de interpretação |
|---|---|---|
| Suítes Vitest | 402/402; 49 arquivos; 179 unitários + 223 integração; 371 s | Não atribuir a E2 nem somar totais de branches |
| E2E / RNF04 | 114/114; 57 cenários × 360 e 1280 px; 295 s; 22 capturas listadas no PR | Capturas não inspecionadas individualmente; não é auditoria integral WCAG |
| Cobertura | 27,9% de linhas no total; 80,2% lógica de servidor; telas TSX 0% no Vitest | Escopo distinto, não afirmar 80,2% de todo o projeto |
| Desempenho / RNF03, RNF04 | Carga completa máxima 232 ms e LCP máximo 396 ms na amostra local reportada | Não é carga de 50 usuários, SLA, medida remota ou tempo de correção real |
| Acessibilidade / RNF04 | Medições automáticas básicas registram, entre outros, campos sem rótulo e alvos pequenos | PR #33 trata parte dos achados; sem contraste integral, leitor de tela ou Lighthouse |
| Disponibilidade / RNF02 | Relatório informa 28 smokes reais aprovados e 23 pulados | Não medir disponibilidade percentual por número de smokes; E3 confirma execução posterior |
| RNF06 / RF05–06 | Testes simulados, sem teste real no Judge0 | Isolamento, tempo real e serviço externo continuam pendentes |

O texto do PR #36 que descreve o último CI vermelho (PR #31) é histórico; E10 confirma que o PR #32 resolveu a instalação do Chromium. Os PRs #33 e #39 estão integrados; o CI final aprovou migrations, RLS, 443 Vitest e 124 E2E (E2). As medições de desempenho e acessibilidade devem ser repetidas no commit final. Não substituir o teste de carga, a auditoria de acessibilidade ou o estudo empresarial por relatórios de outro commit.

## 8. Rastreabilidade da demanda empresarial (3aq Tecnologia)


| Necessidade | RF/RN/FR associados | Solução / evidência | Resultado demonstrado |
| --- | --- | --- | --- |
| Reduzir leitura manual de currículos | RF02; RF03; RN001; 007 FR-706–708 | Extração de texto/perfil e motor determinístico; `TI/matching-score.test.ts`, `TU/resume-parse.test.ts` | Automação no código/testes; economia de esforço ainda não medida. |
| Reduzir correção manual pelos desenvolvedores seniores | RF05; RF06; RN006; RNF06 | Editor, submissão única, correção por casos e relatório; `TI/code-test.test.ts` | Evidência com sandbox simulado; execução real/tempo/economia pendentes. |
| Avaliações consistentes e redução de subjetividade | RF08; RN003; 009 FR-901–908 | Score histórico imutável, ficha humana padronizada, motivos de decisão; `TI/avaliacao-rh.test.ts`, `TI/evaluation-immutable.test.ts` | Regras verificadas; ausência de viés e justiça operacional não comprovadas apenas por testes técnicos. |
| Centralizar dados e histórico | RF02; RF09; RN007 | Modelo relacional, busca por nome/e-mail/tecnologia e histórico; `TI/profile-details.test.ts`, `TE/candidate-search.spec.ts` | Funcionalidade existente; fluxo de convite efetivo pendente. |
| Informar candidato sobre andamento e decisão | RF03; RF08; RN005; 009 FR-907; 011 | E-mails de eventos, acompanhamento, retorno opcional; `TI/email-notifications.test.ts` | Entrega real/obrigatoriedade integral não comprovadas; notificações internas e revisão humana planejadas. |
| Reduzir em pelo menos 50% tempo anúncio → proposta | RF07; 010 FR-1001–1009 | Indicadores, alertas e linha de base; `TI/velocidade-indicadores.test.ts`, `TI/recruiter-digest.test.ts`, `docs/entregas/linha-de-base.md` | Medição implementada; estudo de esforço pendente; sem série real da 3aq, não afirmar meta atingida. |
| Proteção de dados e segurança operacional | RNF01; RNF05; RNF06; RN004 | AES-256-GCM seletivo, guardas, export/exclusão, sandbox externo, backups; E2/E4 | Evidência técnica parcial, sem certificação LGPD nem prova integral de isolamento. |


A referência externa de 45 dias corresponde ao ponto médio da faixa de 30–60 dias da pesquisa descrita no documento de linha de base. O alvo comparativo de 22,5 dias não é uma meta comprovada da empresa. O marco final externo (vaga preenchida) difere de proposta/aprovação no CLTech. O estudo de esforço (dois avaliadores, 20 currículos e cinco soluções) mede trabalho humano, não tempo de contratação.


### 8.1 Cadeia problema → objetivo → requisito → implementação → evidência

Numeração P1–P8 e O1–O8 adotada da [matriz do PR #34](https://github.com/daviferreira-dev/CLTech/blob/66fa9eebb2cdfeecc40e2fa924322b2353f8f724/docs/rastreabilidade.md). Os objetivos complementam os requisitos oficiais, não são novos requisitos. As referências de implementação e evidência correspondem à main, com incrementos integrados rastreados separadamente.

| Problema | Objetivo | RF/RNF/RN | Implementação / evidência | Resultado |
|---|---|---|---|---|
| P1 — triagem manual demorada | O1 — automatizar triagem antes do RH | RF02, RF03, RN001–003 | `S/matching/score.ts`, `S/applications/apply.ts`; `TI/evaluation-on-apply.test.ts`, `TI/matching-score.test.ts`; E2 | Motor determinístico verificado; esforço não medido |
| P2 — correção manual por seniores | O2 — automatizar teste e correção | RF04–06, RN006, RNF06 | `S/code-test/session.ts`, `S/code-test/grading.ts`; `TI/code-test.test.ts`; E2 | Correção simulada testada; Judge0 real pendente |
| P3 — dados dispersos | O3 — centralizar candidatos, vagas e histórico | RF01, RF02, RF07, RF09, RN007 | `prisma/schema.prisma`, `S/candidates/search.ts`, `S/jobs/dashboard.ts`; `TI/auth.test.ts`, `TE/candidate-search.spec.ts`; E2 | Centralização existente; convite não implementado |
| P4 — avaliação não padronizada | O4 — critérios uniformes e nota imutável | RF08, RN003, RF06 | `S/applications/interview-evaluation.ts`, `S/applications/decision.ts`; `TI/avaliacao-rh.test.ts`, `TI/evaluation-immutable.test.ts`; E2 | Padronização técnica; não prova ausência de viés |
| P5 — candidato sem retorno | O5 — comunicar andamento | RF03, RF08, RN005 | `S/email/notify.ts`, `S/applications/list.ts`; `TI/email-notifications.test.ts`, `TE/my-applications.spec.ts`; E2 | Eventos disponíveis; envio não garantido |
| P6 — proteção de dados | O6 — proteger e garantir direitos | RNF01, RNF05, RN004 | `S/crypto.ts`, `S/candidates/privacy.ts`; `TI/lgpd-access.test.ts`, `TI/lgpd-rights.test.ts`; E2/E4 | Parcial; FR-909 e retenção pendentes; RLS integral integrado no #33 e verificado no E2 |
| P7 — contratação demorada | O7 — medir e reduzir tempo anúncio → proposta | RF07, 010 FR-1001–1009 | `S/jobs/metrics.ts`, `S/jobs/stalled.ts`, `S/jobs/digest.ts`; `TI/velocidade-indicadores.test.ts`, `TI/recruiter-digest.test.ts`; E2 | Indicadores disponíveis; redução de 50% não comprovada |
| P8 — acesso web utilizável | O8 — responsividade, desempenho e disponibilidade | RNF02–04 | `C/ui/`, `.github/workflows/smoke-producao.yml`; E2/E3, E6 histórico | Evidência parcial; testes de carga e acessibilidade integral pendentes |

## 9. Divergências e pendências


| Referência | Constatação atual | Ação documental / de validação |
| --- | --- | --- |
| D1; RNF01/05; RN004 | ERS v1.1 consultado já distingue cifra seletiva; spec de divergências antiga ainda exige emenda. Nomes/e-mails permanecem pesquisáveis; acesso do titular também existe. | Confirmar ERS binário vigente; harmonizar constituição, spec 001/006 e redação RN004; não alterar requisitos unilateralmente. |
| RF02; 001 FR-009 | E-mail consta no GET do perfil, mas não integra o schema de atualização; o serviço atualiza apenas o nome em User. | Formalizar se edição de e-mail permanece no escopo; não declarar requisito técnico integralmente atendido. |
| D2; RNF06; 005 NFR-201 | Matriz antiga diz VM Oracle pendente. Deploy atual documenta Judge0 CE público e envio de código a serviço externo para execução; configuração real não verificada. | Atualizar arquitetura/viabilidade/aviso conforme evidência; validar serviço, isolamento e dependência; não declarar VM própria implementada. |
| D3; RF03; 002 FR-034/036 | Gatilhos de recálculo continuam, mas match inexistente é calculado na leitura; sinais profissionais também contam sem currículo. ERS v1.1 consultado dizia que não calcula em consulta; v2.0 documenta o fallback conforme registro de mudanças. | Reconciliar ERS/spec com PR #28 e spec 007; medir efeito no RNF03; manter currículo obrigatório na inscrição. |
| D4; RF07 | Painel calcula métricas determinísticas, sem insights gerados livremente. ERS v1.1 consultado registra decisão sujeita ao aval do orientador. | Solicitar evidência de aprovação; spec 010 já integrada, status Draft desatualizado. |
| D5; RF05/06; 005 FR-205; RNF06 | ERS indica até 20 execuções, uma retentativa e 10s por submissão. Implementação possui teto geral MAX_TEST_RUNS=20, reabre falha persistente após 5 min e aplica limite de CPU de até 10s por caso e wall time adicional de 5s; não comprova 10s totais. | Conferir limite efetivo do desafio; harmonizar semântica de retentativa e limite temporal; validar sandbox real. |
| D6; RN005; UC20 | SMTP e modelos implementados; envio pode estar desativado, não há disparo direto de feedback ao término de toda correção, retorno escrito opcional. | Reconciliar obrigatoriedade/etapa de feedback, evidência SMTP e relação include no diagrama; não marcar RN005 integralmente atendida. |
| D7; RF04 | Stack, requisitos e pipeline travados após publicação; demais campos permitidos conforme regra atual. | ERS v1.1 consultado já contempla a trava; preservar, conferir contra versão versionada. |
| D8; RF03 | Listagem pública, candidatura e compatibilidade autenticadas. | ERS v1.1 consultado contempla listagem pública; preservar. |
| D9; RF02 | GitHub coleta automática; LinkedIn/Lattes como links. OAuth de LinkedIn não é API de dados profissionais. | ERS v1.1 consultado contempla; verificar comunicação atual e testes externos. |
| D10; RF01 | Sessões JWT e guarda que consulta usuário no banco. | Preservar arquitetura e conferir redação da sessão no ERS. |
| D11; RN001 | Motor de triagem por regras no Next.js, sem serviço Python/FastAPI separado. | ERS v1.1 consultado registra decisão; constituição ainda descreve serviço Python. Harmonizar após aprovação. |
| RF09; UC30 | Link de convite aponta para `/recrutamento/vagas`, sem envio de convite a candidato anterior. | Formalizar fluxo e verificar no código ou manter pendente. |
| 009 FR-909 | Exportação não inclui fichas, notas automáticas nem motivo/retorno; aprovação do orientador pendente na spec. | Não confundir com export básico. Decidir escopo e executar em etapa separada. |
| 010 FR-1008 | Referência de mercado e protocolo existem; medições do estudo ainda pendentes. | Executar estudo e anexar resultados; meta real da 3aq não comprovada. |
| 011 / 012 | Transparência/revisão e retenção não identificadas como implementadas na main. | Manter planejado/proposto, sem antecipar aprovação nem fazer commit. |
| UML / ERS / README | ERS, diagramas e README foram atualizados nos PRs #34–#38; as ações de vaga/currículo do #39 são posteriores e exigem alinhamento de diagramas, API e dicionário. | Revisar em tarefa separada; atualização da matriz não autoriza alteração desses arquivos. |
| Validação E2E (resolvida) | PR #32 fixa Ubuntu 24.04; CI final de 30/11 executou 124 testes Playwright com sucesso. | Preservar E2 como evidência e acompanhar futuras regressões. |
| ERS binário | Cópia da biblioteca v1.1 consultada, mas binário atual de GitHub não recuperado integralmente. | Conferir versão/hash e eventuais alterações antes de aprovação final; preservar IDs até validação. |


### 9.1 Conciliação com a matriz e o ERS integrados no PR #34

O registro de mudanças do ERS v2.0 resolve parte da desatualização textual do ERS v1.1, mas não substitui as specs nem demonstra aprovação formal dos ajustes de escopo. A matriz do PR #34 ainda declara base após o PR #30, inclui spec 010 e descreve RLS integral, já integrado pelo #33. A consolidação corrige essa mistura de bases, preserva os 22 identificadores oficiais, os 156 requisitos técnicos e os 39 critérios SC e mantém I/V separados.

| Tema / origem | Redação ou evidência da proposta v2.0 | Decisão de consolidação / ação pendente |
|---|---|---|
| RF01 / RNF01 | OAuth verificado, recuperação/troca de senha, limite de tentativas e HSTS/CSP | Incorporado na rastreabilidade da main, complementado pelo #32; não confundir configuração com teste real de provedor |
| RF02 / 001 FR-014 | Limite da hospedagem 4,5 MB, distinto do requisito 5 MB | Registrar diferença; fixture textual no #33 e remoção no #39 integradas e com CI aprovado; e-mail editável segue divergente |
| RF03 / FR-034 | Fallback de match ausente e e-mail de recebimento formalizados | Divergência textual do ERS tratada pelo v2.0 conforme registro de mudanças; a spec 002 ainda deve ser alinhada; #39 implementa limpeza de match sem sinal |
| RF04/RF05 | Catálogo, permissões de admin, modelos de e-mail, encerramento e linguagens | Contemplado na main; novas ações de vaga no #39 requerem atualização adicional de ERS/diagramas/API |
| RF06 / RNF06 | Judge0 público explicitado | Manter validação parcial, limites de CPU por caso não equivalem a prazo total; recuperação do #32 incorporada |
| RF07 / D4 / 010 | Métricas, referência de 45 dias, candidatos parados e resumo diário | Manter ausência de aval registrado do orientador para D4; meta e estudo de esforço pendentes |
| RF08 / 009 | Ficha, motivos e decisão em lote | Main cobre os fluxos; FR-909 continua pendente; #32 resolve corrida de decisões conforme código e CI |
| RF09 | Convite documentado como link | Preservar diferença entre atalho e convite real |
| RN005 | Eventos de processo, templates e até três tentativas | Manter parcial para obrigação integral: OFF, SMTP opcional, melhor esforço; código do #32 melhora logs, não garante entrega |
| RNF05 / RLS | ERS proposto descreve RLS em todas as tabelas e CI | RLS integral por migration integrada no #33; CI final aprovado; não afirmar política de acesso por linha; guardas continuam essenciais |
| UML / DER | Figuras novas, 25 tabelas e novas relações | PR #38 integrado; fontes de casos de uso verificadas (§6.2); #39 adiciona `archivedAt`, exige conferência das figuras e dicionário |
| Evidências Sprint 3 | 402/402 e 114/114, relatório com base #31 | Preservar E6 e seus limites; E10 comprova sucesso do CI no #32; E2 comprova o CI final, mas não atribuir a ele totais do relatório |
| Manual/API/README | PR #35: `docs/api.md`, `docs/manual-execucao.md`, `README.md`, `docs/README.md` | Documentação integrada; harmonizar novos endpoints do #39, limites e papéis em revisão própria |
| Backlog e limitações | PR #34: `docs/entregas/Sprint3_Backlog_Final.md`, `Sprint3_Limitacoes_e_Evolucao.md`, `Sprint3_Guia_Apresentacao.md` | Harmonizar com §9 e resultados finais, sem declarar concluída a demanda sem medições |
| Participação individual | PR #37: `docs/entregas/Sprint3_Participacao_Individual.md` | Entrega separada; não constitui prova funcional nem lista oficial de UCs curriculares |

### 9.2 Ratificação e pendências remanescentes

- Confirmados os merges #33–#39 e o commit final `66fa9eebb2`, sem PRs abertos na consulta; a alteração concorrente do #34 já está integrada e foi consolidada nesta revisão.
- Confirmada aprovação do CI final, inclusive RLS, migrations, 443 testes Vitest e 124 E2E; smoke de produção aprovado. Não atribuir a esses resultados medições de outro commit.
- ERS: o binário da v2.1 foi conferido em 30/11 (texto comparado com a v2.0, sumário regerado no Word, figura do DER incluída na §5.4). Continuam pendentes as aprovações de divergências pelo orientador (especialmente D4 e D11).
- Preservar as pendências de negócio, desempenho sob carga, disponibilidade, acessibilidade integral, exportação ampliada, retenção, SMTP e Judge0 real até evidência suficiente.
- Publicar exclusivamente `docs/rastreabilidade.md` após conferir a main imediatamente antes do commit. Não editar ERS, diagramas ou código nesta tarefa.

## 10. Histórico de revisão

| Data | Versão | Alteração | Situação |
|---|---|---|---|
| 20/10/2026 | Base original | RF/RNF/RN, testes e pendências | Commit [78480f2870](https://github.com/daviferreira-dev/CLTech/commit/78480f2870) |
| 24/10/2026 | ERS v1.1 | Revisão Sprint 2 e diagramas refeitos | Fonte histórica; não implica mudança na matriz original |
| 30/11/2026 | 2.0 proposta | Consolidação dos requisitos técnicos e oficiais, casos de uso, evidências, divergências, demanda e pendências | Aprovada pelo responsável; publicação bloqueada por permissão |
| 30/11/2026 | 2.1 | PR #32: segurança, concorrência, índices, limites, execução de código e CI verde | Base `bcbec20ffa`; revisão documental |
| 30/11/2026 | 3.0 proposta | Consolidação da v2.1 com PR #34; rastreamento #33–#39, evidências e UML proposto | Revisão local, main ainda no #32; não publicada |
| 30/11/2026 | 3.1 | Ratificação pós-merge #33–#39; ERS v2.0, UML, novas funcionalidades, CI final 443/124 e smoke | Base `66fa9eebb2`; revisão documental pronta para publicação |
| 30/11/2026 | 3.2 | Base documental passa ao ERS v2.1 (PR #43); matriz das unidades curriculares integrada em entregável próprio (PR #42) | Base de código `66fa9eebb2` inalterada; PRs #40–#43 só de documentação |

**Manutenção:** atualizar esta matriz quando um requisito, comportamento, teste, evidência ou decisão de escopo mudar; registrar commit de referência e data da evidência. Revalidar o estado da main imediatamente antes de publicar. O ERS segue como fonte de requisitos oficiais; a matriz não substitui autorização de mudança de escopo.
