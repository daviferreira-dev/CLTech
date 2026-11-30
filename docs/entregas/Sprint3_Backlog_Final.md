# Backlog final — CLTech (Sprint 3)

**Data**: 20/11/2026, atualizado em 30/11/2026 · **Base**: `main` após o PR #40 · **Fontes**: `specs/`, `specs/ORDEM-EXECUCAO.md`,
`specs/DIVISAO-EQUIPE.md`, `gh pr list --repo daviferreira-dev/CLTech --state all` e `git log`.

Os PRs são do repositório `daviferreira-dev/CLTech`. Até o fim da Sprint 2 o trabalho entrava
direto na `main` (sem PR); por isso as specs 001 a 007 aparecem com o commit, não com o PR.

---

## 1. Concluídos

### 1.1 Specs entregues

| Item | Requisitos | Spec | Entrega |
|---|---|---|---|
| Portal do candidato: cadastro, login, perfil, GitHub, currículo, vagas, candidatura | RF01–RF03, RN007 | `specs/001-portal-candidatura` | Sprints 1 e 2 (commits até `b81720d`) |
| Painel de recrutamento: construtor de vagas, painel, relatório, decisão, busca de candidatos, triagem | RF04, RF07–RF09, RN001–RN004 | `specs/002-painel-de-recrutamento` | Sprint 2 (commits até `b81720d`) |
| Identidade visual e design system | RNF04 | `specs/003-identidade-visual` | Fases 1–5 (`63a1625` a `e04a93e`) |
| Fluxo funcional das telas (estado na URL, erros com saída) | RNF04 | `specs/004-fluxo-funcional-telas` | Fases 2–5 (`085a395` a `e04a93e`) |
| Teste técnico e correção automática | RF05, RF06, RN006, RNF06 | `specs/005-teste-tecnico` | `32413d8`; Judge0 público em `6d913d8`/`2a9fb16` |
| Auditoria LGPD e direitos do titular (exportar, excluir, aviso de privacidade) | RNF01, RNF05, RN004 | `specs/006-lgpd` | `5ef8eec`, `0a20e10` |
| Perfil profissional completo e preenchimento pelo currículo | RF02 | `specs/007-perfil-completo` | `f1eb9ba`, `2babf46`, `eca4d10` |
| Avaliação do RH: ficha padrão, motivo de reprovação com retorno, decisão em lote | RF08, RN003 | `specs/009-avaliacao-rh` | PR #19 (exceto FR-909) |
| Velocidade e indicadores: meta de tempo do anúncio à proposta, candidatos parados, tempo por etapa, resumo diário ao recrutador | RF07 | `specs/010-velocidade-indicadores` | PR #31 (exceto o estudo de esforço do FR-1008) |

### 1.2 Entregas por PR (Sprint 3)

| PR | Entrega | Requisito / spec |
|---|---|---|
| #1, #2 | Credencial fora do repositório, testes isolados, ambiente local com Docker, download do currículo decifrado | RNF01, RNF05 |
| #3 | Correções do E2E, login com GitHub, modelo de e-mail de entrevista | RF01, RN005 |
| #4 | README novo, modelos de PR/issue | Documentação |
| #5 | Revisão de design, tema escuro, E2E de login | RNF04 (003) |
| #6 | Verificação de e-mail no login social, limite de tentativas, CSP | RNF01 |
| #7 | Primeiro login com GitHub já conecta o portfólio | RF01, RF02 |
| #8, #9 | LinkedIn: `email_verified` como texto, pede o link do perfil | RF01, RF02 (D9) |
| #10 | Fontes hospedadas localmente | RNF04 |
| #11 | Visão geral de todas as vagas, com funil, gargalo e filtros | RF07 |
| #12 | Biblioteca de modelos de e-mail e envio automático por fase | RN005, RF04 (spec 008, sem pasta em `specs/`) |
| #13 | Esqueci minha senha e troca de senha logado | RF01 |
| #14 | Import perdido no merge (testes) | — |
| #15 | Foto de perfil do GitHub/LinkedIn | RF01 |
| #16 | Correções do E2E (P1–P6, F5–F7) e specs 009–011 | Vários |
| #17, #18 | Migrations aplicadas no deploy de produção | Operação |
| #19 | Spec 009 (avaliação do RH) | RF08 |
| #20 | Senha de demonstração fora dos guias | RNF01 |
| #21 | Mensagens de erro em português, com saída | RNF04 (004) |
| #22 | Combinado 4: migrations automáticas e rota de expiração agendada | Operação, RF05 |
| #23 | E-mail tenta de novo até 3 vezes quando o SMTP falha | RN005 |
| #24 | Spec 012 (prazo de guarda), só documento | RNF05 |
| #25 | E2E no CI, guarda de schema e RLS, smoke pós-deploy | Qualidade |
| #26 | Vaga legível pelo Google (JobPosting) e perguntas sugeridas na ficha | RF03, RF08 |
| #27 | Backup semanal cifrado, guarda de migration destrutiva, roteiro de incidente | RNF02, operação |
| #28 | Compatibilidade calculada na hora (só o que falta), ajustes na ficha, no teste e nos erros do cadastro de vaga | RF03, RNF03 |
| #29 | Transições em menus, diálogos, campos com erro e cartões | RNF04 |
| #30 | Smoke de produção a cada 6 h, backup cifrado dos currículos, documentação do Judge0 público | RNF02, operação |
| #31 | Spec 010 (Cassiano): card da meta com filtro de período (`src/server/jobs/metrics.ts`), candidatos parados (`stalled.ts`), tempo por etapa na visão geral, resumo diário por e-mail às 8h (`digest.ts`, cron `/api/internal/recruiter-digest`), variáveis no `.env.example` e `docs/entregas/linha-de-base.md` | RF07 (spec 010) |
| #32 | Riscos da análise de System Design: login OAuth recusa provedor sem verificador de e-mail, teste de código fora da transação (reserva atômica, crédito devolvido em falha), decisões sem corrida (update condicional), migration com índices e travas únicas (etapa aberta, currículo vigente), limite de uso no upload de currículo e no sync, CI fixado em `ubuntu-24.04` | RNF01, RNF02, RF05 |
| #33 | RLS ligado em todas as tabelas por migration e checagem no CI, campo sem rótulo e alvos de toque de 24 px, PDF de fixture real com teste de extração, remoção de código sem uso, revisão de autorização das rotas | RNF01, RNF04 |
| #34 | ERS v2.0 (.docx e PDF), matriz de rastreabilidade, backlog final, limitações e guia de apresentação | Documentação |
| #35 | README, manual de execução e documentação da API finais | Documentação |
| #36, #37 | Relatório e evidências de testes da Sprint 3; participação individual | Documentação |
| #38 | Diagramas coerentes com o sistema e banco final com dados de demonstração | Documentação |
| #39 | Relato do testador: formato de data no perfil, **excluir rascunho** sem candidaturas, **reabrir** vaga encerrada, **arquivar/desarquivar** vaga (migration `archivedAt`) e **remover currículo** (versões sem candidatura saem do banco e do Storage) | RF04, RF02 |
| #40 | Matriz de rastreabilidade v3.1 | Documentação |

### 1.3 Pós-PR #30: o que mudou desde a primeira versão deste backlog

Conferido no código em 30/11: reabrir e arquivar vaga (`POST …/reopen`, `POST|DELETE …/archive`), excluir
rascunho (`DELETE /api/recruiter/jobs/{id}`), remover currículo (`DELETE /api/me/resume`), RLS em todas as
tabelas, 16 migrations, 44 arquivos de rota, 424 testes (unitários e integração) e 124 e2e no PR #39; no CI final da `main` (30/11), 443 testes e 124 e2e. A tela do
candidato mostra `WITHDRAWN`, mas nenhuma ação leva a ele (item da spec 011, abaixo).

### 1.4 Decisões que fecharam itens do ERS

| Decisão | Resultado |
|---|---|
| D1 | Cifra seletiva por campo; nome e e-mail protegidos por acesso |
| D3 | Compatibilidade gravada em `JobMatch`; a partir do PR #28, calculada na leitura só quando falta |
| D4 | Painel com métricas calculadas, sem texto de IA |
| D5 | 20 execuções antes da submissão, 1 por vez |
| D6 | E-mail por SMTP (Nodemailer), não Resend |
| D8 | Lista de vagas pública |
| D9 | LinkedIn e Lattes como link |
| D10 | Sessão JWT |
| D11 | Triagem em TypeScript dentro do Next.js |
| D2 | Sandbox no Judge0 público (`ce.judge0.com`) em vez da VM própria |

---

## 2. Retirados

| Item | Motivo | Registro |
|---|---|---|
| "Insights gerados pela IA" no painel (RF07, passo 5 da v1.0) | Exigiria LLM pago e não é verificável | D4 |
| Comparação com o mês anterior no painel (RF07) | Não implementada; o painel mostra tempo médio, taxa de avanço e gargalo | ERS v1.1, Apêndice B.4 |
| Serviço Python + FastAPI para a IA | Mesmo algoritmo, um deploy a menos | D11 |
| Coleta automática do LinkedIn e do Lattes | Sem API pública de coleta | D9 |
| VM própria com Judge0 (Oracle Cloud) | Não provisionada; trocada pelo Judge0 público | D2, `docs/deploy-vercel.md` |
| Sessão em banco | Auth.js não grava sessão de banco com login por senha | D10 |
| "Dados extraídos do currículo" em cartão (senioridade, inglês, resumo) na 003 | Não havia campos; o perfil profissional da 007 cobriu parte | `ORDEM-EXECUCAO.md` §1.2 F |
| Sino de notificações no menu | Não havia modelo de notificação | `ORDEM-EXECUCAO.md` §1.2 H; volta na spec 011 |
| Faixa salarial, vínculo CLT/PJ, benefícios, selos da vaga | Sem campo no modelo | `ORDEM-EXECUCAO.md` §1.2 I |
| Instalação local pelo candidato | Fora de escopo pela demanda (100% navegador) | ERS, seção 2.4 |

---

## 3. Futuros

| Item | Spec / origem | Responsável previsto | Situação |
|---|---|---|---|
| Estudo de esforço da equipe (FR-1008, parte 2) | `specs/010-velocidade-indicadores`, `docs/entregas/linha-de-base.md` | Cassiano | Protocolo pronto; faltam as medições com duas pessoas (conferido: nenhum resultado no repositório) |
| Desistir da candidatura, avisos no sistema, "o que encontramos", revisão humana | `specs/011-candidato-transparencia` | Guilherme | Rascunho, **sem código**: não há modelos `Notification` nem `ReviewRequest` e nenhuma rota leva a `WITHDRAWN`; depende do OK do orientador para a D6 |
| Prazo de guarda e exclusão automática dos dados | `specs/012-prazo-de-guarda` | Davi | Proposta, **sem código**: nada é apagado sozinho e não há coluna de último acesso; prazos esperam equipe e orientador |
| Fichas de entrevista e notas automáticas no export LGPD | 009 FR-909 | Davi | Espera o orientador; conferido: `exportMyData` ainda não inclui fichas nem notas automáticas |
| Banco de talentos com histórico, convite para vaga nova e busca com o Gemini | `DIVISAO-EQUIPE.md`, próxima rodada | Cassiano | Sem spec e sem código (nenhuma menção a Gemini no repositório) |
| Detecção de cola no teste de código | `DIVISAO-EQUIPE.md`, próxima rodada | Guilherme | Sem spec e sem código |
| Convite real por e-mail em "Convidar para nova vaga" | RF09 | — | Conferido: o botão em `CandidateSearch.tsx` só abre a lista de vagas |
| Judge0 próprio (VM) | D2 | — | Ver `Sprint3_Limitacoes_e_Evolucao.md` |
| Domínio próprio para o e-mail | RN005 | — | Ver `Sprint3_Limitacoes_e_Evolucao.md` |
| Teste de carga (CT-RNF03), Lighthouse, leitor de tela e axe (CT-RNF04), CT-RNF06 real | ERS, seção 2.2 | — | Não executados; não há k6, axe nem Lighthouse no `package.json` nem no CI |
| Pasta `specs/008-*` com a spec dos modelos de e-mail | PR #12 | — | O código (`JobBuilder`, `builder.ts`, `library.ts`, `emailMoments.ts`) ainda cita "spec 008", mas a pasta não existe |
