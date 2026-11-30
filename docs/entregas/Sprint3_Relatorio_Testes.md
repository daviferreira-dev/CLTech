# Relatório e evidências de testes — Sprint 3

**Data da execução:** 30/11/2026 · **Commit base:** `3665dbf` (`main`, após o PR #31, spec 010)
**Ambiente:** Windows 11, Node 24.13, pnpm 12, Docker local (`cltech-postgres` = Postgres 16, `cltech-mailpit`),
build de produção (`next build && next start`). Nada rodou contra o banco ou o e-mail de produção.
**Evidências:** pasta [`evidencias-sprint3/`](evidencias-sprint3/) (logs, JSON do Playwright, medições e capturas de tela).

---

## 1. Resumo

> **Atualização final (30/11/2026, depois dos PRs #32 a #43).** Os números desta seção são da
> execução local sobre o PR #31. O resultado que vale para a entrega é o CI da `main`:
> **443 de 443 testes Vitest em 52 arquivos e 124 de 124 e2e** (cada cenário em 1280 e 360 px), com lint,
> tipos, migrations, RLS em todas as tabelas e build aprovados
> ([run 46460732471](https://github.com/daviferreira-dev/CLTech/actions/runs/46460732471)).
> O Chromium do e2e, que falhava em 27/11, foi corrigido no PR #32 (runner fixado no Ubuntu 24.04).

| Item | Resultado |
|---|---|
| Vitest (`pnpm test`) | **402 de 402 passaram**: 49 arquivos (19 unitários com 179 testes, 30 de integração com 223), **371 s** (6 min 11 s) |
| Playwright (`pnpm test:e2e`) | **114 de 114 passaram**: 57 cenários × 2 telas (1280 px e 360 px), **295 s** (4 min 55 s), fora o build |
| Cobertura (`--coverage`, v8) | **27,9 % das linhas no total**; **80,2 % na lógica de servidor** (`src/server`, `src/lib`, `src/app/api`); **0 % nas telas** (`.tsx`), que só o Playwright exercita |
| CI no GitHub (`main`) | **O último run (PR #31, 27/11) está vermelho**: o job `e2e` falhou no passo de instalação do Chromium, antes de rodar os testes; `check` passou e os checks do próprio PR #31 estavam verdes. Os 4 runs anteriores, verdes |
| Smoke de produção | 28 execuções reais, todas verdes (as outras 23 foram `skipped` pelo filtro do gatilho) |
| Medição de desempenho | Local, build de produção: carga completa ≤ 232 ms em todas as telas; LCP ≤ 396 ms |
| Não testado | Leitor de tela, teste de carga (50 usuários), teste com usuários reais, Lighthouse, contraste automático, execução real no Judge0 |

Comandos usados (rodar de novo reproduz tudo):

```bash
pnpm test --coverage          # Vitest, banco cltech_test do Docker local
pnpm test:e2e                 # Playwright, banco recém-criado e semeado (pnpm db:seed), SMTP no Mailpit
```

### O que evoluiu desde a Sprint 2

| | Sprint 2 (24/10) | Sprint 3 (30/11) |
|---|---|---|
| Vitest | 137 testes, 19 arquivos, 118 s | **402 testes, 49 arquivos, 371 s** (+265 testes) |
| Playwright | 58 (29 cenários × 2), 2,2 min | **114 (57 × 2), 4,9 min** |
| Cobertura | não medida | **medida**: 80,2 % da lógica de servidor (o pacote `@vitest/coverage-v8` já estava no projeto) |
| CI | sem CI | `ci.yml` com lint, `tsc`, migrations, build, unit, integração, e2e e GitGuardian |
| Disponibilidade | sem monitor | smoke a cada 6 h e a cada deploy; backup semanal cifrado |
| Segurança | sem revisão registrada | CSP com nonce, limite de tentativas, rotação de chave, `CRON_SECRET`, OAuth só com e-mail verificado (`security-hardening.test.ts`) |
| RN005 (e-mail ao candidato) | adiada | **implementada** e testada (`email-notifications`, `stage-email-template`, `email-resolve`, `mailer-retry`) |
| Teste de código (RF05/RF06) | sandbox simulado; VM não existia | Judge0 público documentado (`docs/deploy-vercel.md`); **execução real ainda não testada** |
| Lighthouse, carga, usuários reais | pendentes | **continuam pendentes** (seção 11) |

Itens novos nesta sprint com teste: redefinição e troca de senha (13 de integração + 4 e2e), perfil profissional
completo, vínculo de contas externas, ficha de entrevista e reprovação com motivo (spec 009), modelos de e-mail por
etapa, visão geral de vagas, `JobPosting` estruturado, rotação da `ENCRYPTION_KEY` e os indicadores da spec 010
(meta do anúncio à proposta, candidatos parados, resumo diário ao recrutador e tempo por etapa).

---

## 2. Testes funcionais e de integração

### Vitest (`pnpm test`)

Saída completa em [`evidencias-sprint3/vitest.log`](evidencias-sprint3/vitest.log); totais da cobertura em
[`cobertura-resumo.json`](evidencias-sprint3/cobertura-resumo.json).

| Arquivo | Testes | Cobre |
|---|---|---|
| **Integração (banco real)** | **223** | |
| `lgpd-access.test.ts` | 33 | Matriz de acesso: toda rota de recrutador (visitante 401, candidato 403), toda rota do titular (visitante 401, recrutador 403) e a rota interna sem `CRON_SECRET` |
| `code-test.test.ts` | 22 | Etapa de código: prazo no servidor, autosave cifrado, casos ocultos que nunca saem, teto de execuções, tentativa única, correção |
| `password-reset.test.ts` | 13 | Token só como SHA-256, validade de 1 h, uso único, resposta igual para e-mail inexistente, limites |
| `matching-recompute.test.ts` | 12 | Recálculo da compatibilidade nos gatilhos (currículo, GitHub, publicação) |
| `avaliacao-rh.test.ts` | 10 | Motivo da reprovação, decisão em lote, ficha de entrevista (nota de 1 a 5) |
| `lgpd-encryption.test.ts` | 8 | Cifra em repouso (AES-256-GCM), HSTS, log sem dado pessoal, tokens OAuth descartados |
| `external-accounts.test.ts` | 8 | Vínculo GitHub/LinkedIn só com autorização; link inválido recusado |
| `stage-email-template.test.ts` | 8 | E-mail por etapa: modos TEMPLATE, CUSTOM e OFF |
| `job-lock.test.ts` | 7 | Vaga publicada recusa mudar stack, requisitos e etapas |
| `auth.test.ts` | 7 | Cadastro, hash, e-mail duplicado, destino por papel, 1º login OAuth |
| `velocidade-indicadores.test.ts` | 9 | Spec 010: tempo até a proposta, candidatos parados, dados do painel |
| `recruiter-digest.test.ts` | 7 | Resumo diário ao recrutador e rota protegida por `CRON_SECRET` |
| `matching-score.test.ts` | 7 | Cálculo do score |
| `job-publish.test.ts` | 6 | Vaga só publica com tecnologias, requisitos e etapas |
| `session-orphan.test.ts` | 6 | Sessão de usuário apagado ou rebaixado perde o acesso |
| `profile-details.test.ts` | 6 | Experiência, formação, idiomas; datas e links inválidos |
| `oauth-avatar.test.ts` | 6 | Foto de perfil do provedor |
| `email-resolve.test.ts` | 6 | Escolha do e-mail de cada momento |
| `email-notifications.test.ts` | 5 | Candidatura recebida, reprovado, aprovado, vaga encerrada; falha de SMTP não derruba a decisão |
| `lgpd-rights.test.ts` | 5 | Exportação de dados e exclusão de conta |
| `resume-access.test.ts` | 5 | Currículo só por papel autorizado |
| `security-hardening.test.ts` | 5 | Limite de tentativas (login, cadastro), papel relido no banco, rotação de chave |
| `jobs-overview.test.ts` | 4 | Visão geral das vagas |
| `evaluation-on-apply.test.ts` | 4 | Nenhuma candidatura sem avaliação automática |
| `evaluation-decision-immutable.test.ts` | 3 | Decisão do recrutador não altera o score |
| `application-race.test.ts` | 3 | Candidatura duplicada simultânea barrada pelo índice único |
| `resume-upload.test.ts` | 3 | Upload: aceita PDF, recusa > 5 MB (413) e formato falso (415) |
| `evaluation-immutable.test.ts` | 2 | `UPDATE` em `Evaluation` falha no banco |
| `job-close-on-approval.test.ts` | 2 | Vaga fecha quando todas as posições são preenchidas |
| `oauth-login.test.ts` | 1 | Login OAuth |
| **Unitários (sem banco)** | **179** | |
| `check-migrations.test.ts` | 48 | Guarda de migrations (RLS, nada destrutivo) |
| `external-profiles.test.ts` | 30 | Links de GitHub, LinkedIn e Lattes: domínio e formato |
| `velocidade-indicadores.test.ts` (unitário) | 20 | Dias até a proposta, média, veredito, regra de candidato parado, datas, variáveis documentadas |
| `resume-parse.test.ts` | 13 | Leitura estruturada do currículo |
| `security-hardening.test.ts` | 11 | CSP com nonce, `CRON_SECRET`, sandbox local, e-mail verificado, link https, assunto sem quebra de linha |
| `email-template.test.ts` | 9 | Variáveis dos modelos de e-mail |
| `job-posting.test.ts` | 8 | Dados estruturados da vaga (`JobPosting`) |
| `profile-form.test.ts` | 7 | Formulário de perfil |
| `interview-criteria.test.ts` | 5 | Critérios da ficha de entrevista |
| `mensagens-de-erro.test.ts` | 5 | Mensagens de erro em português |
| `mailer-retry.test.ts`, `migration-url.test.ts` | 4 cada | Nova tentativa de envio; URL de migration |
| `email-moments`, `local-storage` | 3 cada | Momentos de e-mail; storage local recusado na Vercel |
| `errors`, `labels`, `markdown` | 2 cada | Erros da API, rótulos, Markdown |
| `recruiter-digest-email.test.ts` | 2 | Assunto e HTML do resumo ao recrutador |
| `local-sandbox.test.ts` | 1 | Sandbox local |

### Playwright (`pnpm test:e2e`), por arquivo

Cada cenário roda em 1280 px e em 360 px. Resultado bruto: [`e2e-resultado.json`](evidencias-sprint3/e2e-resultado.json)
(`expected: 114, unexpected: 0, flaky: 0`) e [`e2e.log`](evidencias-sprint3/e2e.log).

| Arquivo | Cenários | Cobre |
|---|---|---|
| `login.spec.ts` | 16 | Login, cadastro, `aria-invalid`, mostrar senha, `callbackUrl`, botões OAuth (PKCE e `state`), erros de OAuth em português, permissões por papel |
| `error-codes.spec.ts` | 9 | Cada código de erro da API vira mensagem e próximo passo |
| `application.spec.ts` | 4 | Vagas sem login, filtro, candidatura deslogado, sem currículo |
| `auth.spec.ts` | 4 | Cadastro, senha errada, destino do recrutador, sessão persistente |
| `password-reset.spec.ts` | 4 | Esqueci a senha (e-mail no Mailpit), link de uso único, troca logado |
| `job-match.spec.ts` | 3 | Compatibilidade: some deslogado, orientação sem currículo, muda com o currículo |
| `profile.spec.ts` | 2 | Perfil persiste; PDF aceito, `.txt` recusado |
| `my-applications.spec.ts` | 2 | Minhas candidaturas e estado vazio |
| `velocidade-indicadores.spec.ts` | 3 | Meta e candidatos parados no painel, filtro de período, tempo por etapa |
| `jobs-overview.spec.ts` | 2 | Visão geral das vagas, filtro por status, alternância de modo |
| `candidate-search.spec.ts` | 2 | Busca de candidato e histórico agrupado; busca sem resultado |
| `avaliacao-rh.spec.ts` | 2 | Reprovar exige motivo e o retorno chega por e-mail; reprovação em lote |
| `application-detail.spec.ts`, `dashboard.spec.ts`, `job-builder.spec.ts`, `email-templates.spec.ts` | 1 cada | Relatório do candidato; painel; criar, publicar e travar vaga; editar modelos de e-mail |

### Cobertura

| Parte do código | Linhas cobertas |
|---|---|
| Total (todo `src/`) | 27,9 % (5 123 de 18 346); ramos 76,5 %; funções 67,1 % |
| Lógica de servidor: `src/server`, `src/lib`, `src/app/api` | **80,2 %** (5 027 de 6 265); ramos 80,4 % |
| `src/lib/validation` (schemas zod) | 100 % |
| `src/server/email`, `matching`, `jobs`, `integrations`, `candidates` | 96 %, 96 %, 94 %, 90 %, 89 % |
| `src/server/sandbox`, `src/server/auth`, `src/app/api` | 59 %, 60 %, 49 % |
| Telas e componentes (`src/app/(…)`, `src/components`) | 0 % no Vitest; só o Playwright passa por elas, sem medir cobertura |

O número total é baixo porque o Vitest não renderiza páginas React. O valor útil é o 80 % da lógica;
os 0 % das telas são lacuna da medição, não ausência de teste (as 114 execuções e2e passam por elas).

---

## 3. Validação com dados válidos, inválidos e limites

| Entrada | Válido | Inválido | Limite | Teste |
|---|---|---|---|---|
| Currículo (formato) | PDF aceito, vira currículo vigente | arquivo com extensão e MIME de PDF mas conteúdo falso → 415; `.txt` recusado sem apagar o anterior | — | `resume-upload.test.ts`, `profile.spec.ts` |
| Currículo (tamanho) | 1 KB aceito | 6 MB → 413, currículo anterior preservado | **só 6 MB testado; o limite exato de 5 MB não** | `resume-upload.test.ts` |
| Senha | `senhaSegura123` aceita | `curta` recusada, campo com `aria-invalid` | regra `min(8)` testada só com valor bem abaixo; 7 versus 8 caracteres não | `login.spec.ts`, `password-reset.test.ts`, schema em `src/lib/validation/auth.ts` |
| E-mail no cadastro | novo aceito | duplicado → mensagem genérica, sem revelar a conta; maiúsculas normalizadas | — | `auth.test.ts`, `login.spec.ts` |
| Login | senha certa | senha errada e e-mail inexistente dão a mesma mensagem; campos vazios com erro em linha | **5 falhas por e-mail e 30 por IP** em 15 min bloqueiam; a 6ª tentativa de cadastro é recusada; janela vencida recomeça | `security-hardening.test.ts`, `login.spec.ts` |
| Redefinição de senha | token válido troca a senha uma vez | token expirado, reutilizado, senhas diferentes, e-mail inexistente (mesma resposta) | validade de 1 h; 3 pedidos por e-mail e 20 por IP | `password-reset.test.ts` |
| Perfil profissional | experiência, formação e idiomas válidos | fim antes do início, link sem `https`, nível ausente | datas `YYYY-MM` | `profile-details.test.ts`, `profile-form.test.ts` |
| Links externos | GitHub, LinkedIn, Lattes com formato certo | outro domínio, ID do Lattes sem 16 dígitos, link do LinkedIn inválido | exatamente 16 dígitos | `external-profiles.test.ts`, `external-accounts.test.ts` |
| Ficha de entrevista | cinco notas de 1 a 5 | critério faltando, a mais, fora da faixa, não inteiro | 1 e 5 como bordas | `interview-criteria.test.ts`, `avaliacao-rh.test.ts` |
| Vaga | publica com tecnologias, requisitos e etapas | sem tecnologias, sem requisitos, sem etapa, as três faltando; publicar de novo → 409 | — | `job-publish.test.ts`, `job-lock.test.ts` |
| Etapa de código | desafio e linguagem aceita | sem desafio (`INCOMPLETE_JOB`), linguagem fora das aceitas, 2ª submissão, execução além do teto | teto de execuções; tempo esgotado | `code-test.test.ts` |
| Decisão do recrutador | aprovar, reprovar com motivo | reprovar sem motivo (rota exige), avançar em lote para entrevista, candidatura de outra vaga | — | `avaliacao-rh.test.ts` |
| Exclusão de conta | confirmação exata | sem a confirmação: nada é apagado | — | `lgpd-rights.test.ts` |
| Corpo da API | JSON válido | JSON malformado → 400 `VALIDATION_ERROR`; nome vazio e cidade longa têm texto próprio | — | `errors.test.ts`, `mensagens-de-erro.test.ts` |
| Link da reunião, assunto do e-mail | `https` | outro esquema; quebra de linha no assunto | — | `security-hardening.test.ts` (unitário) |

Os schemas zod ficam em `src/lib/validation/` (7 arquivos) e têm 100 % de cobertura de linhas, exercitados pelos testes
acima por meio das rotas e dos serviços; não há arquivo de teste por schema.

---

## 4. Requisitos funcionais (RF)

Legenda: ✅ testado e passando · 🟡 testado em parte ou só com simulação.

| ID | Requisito (specs) | Testes que cobrem | Status |
|---|---|---|---|
| RF01 | Autenticação e cadastro (001, US1) | `auth.test.ts`, `session-orphan.test.ts`, `password-reset.test.ts`, `oauth-login.test.ts`, `oauth-avatar.test.ts`; `auth.spec.ts`, `login.spec.ts`, `password-reset.spec.ts` | ✅ Login real pelo GitHub e LinkedIn não é testado (botões e redirecionamento sim, com PKCE) |
| RF02 | Perfil do candidato (001 US2, 007) | `resume-upload.test.ts`, `resume-access.test.ts`, `profile-details.test.ts`, `external-accounts.test.ts`, `resume-parse.test.ts`, `profile-form.test.ts`, `external-profiles.test.ts`; `profile.spec.ts` | ✅ Implementado. Extração de PDF real sem teste automatizado: o PDF de teste (`cv-valido.pdf`) tem 47 bytes e o `pdf-parse` o marca `FAILED`; o `.docx` é lido e testado |
| RF03 | Busca e candidatura a vagas (001 US3, 002 US1, 004) | `application-race.test.ts`, `matching-recompute.test.ts`, `matching-score.test.ts`, `jobs-overview.test.ts`; `application.spec.ts`, `job-match.spec.ts`, `my-applications.spec.ts`, `error-codes.spec.ts` | ✅ |
| RF04 | Pipeline da vaga (002 US2, 005 US1) | `job-publish.test.ts`, `job-lock.test.ts`, `stage-email-template.test.ts`, `job-posting.test.ts`; `job-builder.spec.ts`, `email-templates.spec.ts` | ✅ |
| RF05 | Aplicação de teste de código (005 US2, US4) | `code-test.test.ts` (acesso, prazo, execuções, tentativa única); `error-codes.spec.ts` (`NOT_AVAILABLE_YET`) | 🟡 Sandbox simulado; execução real no Judge0 não testada |
| RF06 | Correção automática e relatório (005 US3) | `code-test.test.ts` (casos ocultos, relatório do recrutador); `local-sandbox.test.ts` | 🟡 Idem RF05 |
| RF07 | Painel de recrutamento (002 US3, 004 US4) | `jobs-overview.test.ts`, `velocidade-indicadores.test.ts` (unitário e integração), `recruiter-digest.test.ts`; `dashboard.spec.ts`, `jobs-overview.spec.ts`, `velocidade-indicadores.spec.ts` | ✅ |
| RF08 | Análise do candidato (002 US4, 004 US5, 009) | `evaluation-decision-immutable.test.ts`, `avaliacao-rh.test.ts`, `interview-criteria.test.ts`; `application-detail.spec.ts`, `avaliacao-rh.spec.ts` | ✅ |
| RF09 | Busca e histórico de candidatos (002 US5) | `candidate-search.spec.ts` (2 cenários); acesso em `lgpd-access.test.ts` | 🟡 Só e2e; não há teste de integração da lógica de busca (`src/server/candidates/search.ts`) |

### Specs desta sprint (006 a 012)

| Spec | Estado da spec | Testes |
|---|---|---|
| 006 LGPD | Implementada | `lgpd-encryption`, `lgpd-access`, `lgpd-rights`, `resume-access`; ver RNF05 |
| 007 Perfil completo | Implementada | `profile-details`, `resume-parse`, `profile-form`, `matching-recompute` (tecnologias do perfil no match) |
| 009 Avaliação do RH | Implementada, exceto FR-909 (export LGPD) | `avaliacao-rh.test.ts` (10), `interview-criteria.test.ts` (5), `avaliacao-rh.spec.ts` (2) |
| 010 Velocidade e indicadores | FR-1001 a FR-1007 implementados; FR-1008 pendente em parte (o cabeçalho da spec ainda diz "Draft") | Ver a tabela abaixo |
| 011 Transparência ao candidato | Rascunho, **sem código na `main`** | Nenhum teste |
| 012 Prazo de guarda | Proposta; spec na `main`, **sem código** | Nenhum teste |

#### Spec 010, requisito a requisito

| FR | O que pede | Testes | Status |
|---|---|---|---|
| FR-1001 | Tempo do anúncio à proposta | `velocidade-indicadores` (unitário e integração) | ✅ |
| FR-1002 | Lista de candidatos parados | `velocidade-indicadores` (unitário e integração) | ✅ |
| FR-1003 | Limite único de dias parados (`STALLED_CANDIDATE_DAYS`, padrão 7) | `velocidade-indicadores` (unitário e integração) | ✅ |
| FR-1004 | Painel devolve os dois indicadores | `velocidade-indicadores.test.ts`, `velocidade-indicadores.spec.ts`; acesso em `lgpd-access.test.ts` | ✅ |
| FR-1005 | Resumo diário por e-mail ao recrutador | `recruiter-digest.test.ts`, `recruiter-digest-email.test.ts` | ✅ em teste; envio em produção não verificado |
| FR-1006 | Agendamento em `vercel.json` | Sem teste; o cron `0 11 * * *` está no arquivo | 🟡 execução agendada na Vercel não verificada |
| FR-1007 | Variáveis documentadas | `velocidade-indicadores.test.ts` (unitário) | ✅ |
| FR-1008 | `linha-de-base.md`: referência de mercado e estudo de esforço | Documento, sem teste | 🟡 referência registrada (45 dias); **estudo de esforço não executado** |

---

## 5. Requisitos não funcionais (RNF)

| ID | Requisito | Evidência | Status |
|---|---|---|---|
| RNF01 | HTTPS e AES-256 em repouso | `lgpd-encryption.test.ts` (8): telefone, código do candidato e currículo cifrados no bucket, chave do objeto sem nome de arquivo, HSTS ≥ 1 ano. Em produção, `curl -I` confirma HSTS, CSP com nonce, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy` e `Permissions-Policy` (seção 5.2) | ✅ |
| RNF02 | Disponibilidade de 95 % no horário comercial | Smoke a cada 6 h e a cada deploy (seção 8); backup semanal cifrado | 🟡 Há monitoramento, mas só a cada 6 h; 95 % em horário comercial não foi medido |
| RNF03 | Consulta ≤ 3 s; correção ≤ 5 min | Telas em ≤ 0,3 s no local e ≤ 0,3 s em produção (seção 5.1); `matching-recompute.test.ts`. Correção assíncrona testada em `code-test.test.ts` | 🟡 Sem teste de carga com 50 usuários; os 5 min da correção dependem do Judge0 público, não medido |
| RNF04 | Responsivo de 360 a 1280 px, WCAG A, carga < 2 s | 114 execuções e2e nas duas larguras; capturas (seção 7); medições (seção 5.1); checagens de acessibilidade (seção 6) | 🟡 Sem Lighthouse, sem leitor de tela |
| RNF05 | LGPD | `lgpd-encryption`, `lgpd-access` (33), `lgpd-rights`, `resume-access`, `session-orphan`; página `/privacidade` e captura | ✅ Os três passos do CT-RNF05 são automatizados (HTTPS, cifra, negação de acesso) |
| RNF06 | Sandbox isolado, sem rede, ≤ 10 s | `code-test.test.ts` com sandbox simulado; `enable_network: false` no código; Judge0 público documentado | 🟡 CT-RNF06 (código que abre rede e laço infinito) **não executado** |

### 5.1 Desempenho

Medido com Playwright/Chromium (`performance.getEntriesByType`), build de produção local, banco local, uma máquina
só (sem rede). Mediana de 5 cargas por tela depois de uma carga de aquecimento. Valores em ms: **TTFB / FCP / LCP / carga
completa**. Arquivo: [`medicoes.json`](evidencias-sprint3/medicoes.json).

| Tela | 1280 px | 360 px | Capturas |
|---|---|---|---|
| Home `/` | 21 / 148 / 148 / 217 | 14 / 128 / 128 / 203 | [1280](evidencias-sprint3/telas/home-1280.png) · [360](evidencias-sprint3/telas/home-360.png) |
| Vagas `/vagas` | 14 / 76 / 192 / 130 | 19 / 100 / 284 / 180 | [1280](evidencias-sprint3/telas/vagas-1280.png) · [360](evidencias-sprint3/telas/vagas-360.png) |
| Entrar `/entrar` | 13 / 84 / 84 / 167 | 19 / 112 / 112 / 232 | [1280](evidencias-sprint3/telas/entrar-1280.png) · [360](evidencias-sprint3/telas/entrar-360.png) |
| Cadastro `/cadastro` | 13 / 96 / 96 / 184 | 13 / 76 / 76 / 159 | [1280](evidencias-sprint3/telas/cadastro-1280.png) · [360](evidencias-sprint3/telas/cadastro-360.png) |
| Privacidade `/privacidade` | 11 / 80 / 80 / 108 | 24 / 128 / 128 / 200 | [1280](evidencias-sprint3/telas/privacidade-1280.png) · [360](evidencias-sprint3/telas/privacidade-360.png) |
| Perfil `/perfil` (candidato) | 18 / 80 / 236 / 120 | 49 / 148 / 396 / 216 | [1280](evidencias-sprint3/telas/perfil-1280.png) · [360](evidencias-sprint3/telas/perfil-360.png) |
| Minhas candidaturas `/candidaturas` | 37 / 108 / 108 / 139 | 46 / 136 / 136 / 209 | [1280](evidencias-sprint3/telas/minhas-candidaturas-1280.png) · [360](evidencias-sprint3/telas/minhas-candidaturas-360.png) |
| Painel `/recrutamento` | 14 / 80 / 244 / 120 | 31 / 112 / 112 / 171 | [1280](evidencias-sprint3/telas/painel-recrutador-1280.png) · [360](evidencias-sprint3/telas/painel-recrutador-360.png) |
| Vagas do recrutador | 17 / 84 / 84 / 122 | 15 / 76 / 216 / 124 | [1280](evidencias-sprint3/telas/vagas-recrutador-1280.png) · [360](evidencias-sprint3/telas/vagas-recrutador-360.png) |
| Busca de candidatos | 18 / 92 / 92 / 142 | 14 / 76 / 76 / 112 | [1280](evidencias-sprint3/telas/busca-candidatos-1280.png) · [360](evidencias-sprint3/telas/busca-candidatos-360.png) |

Em produção (`https://cltech-3aq.vercel.app`, medido em 20/11, só leitura, `curl`, 3 cargas de `/`, `/vagas` e `/entrar`): TTFB entre
0,10 s e 0,27 s e resposta completa entre 0,10 s e 0,28 s. A primeira chamada de `/`, a frio, levou 2,0 s de TTFB
(partida a frio da função na Vercel). `/api/recruiter/dashboard` sem sessão responde 401 em ~1,3 s na primeira chamada.

Limites desta medição: é a máquina de desenvolvimento, sem latência de rede, sem CPU reduzida e sem banco com volume
real. Sustenta "< 2 s de carga" apenas como indício. Um Lighthouse no Chrome do computador da banca ou na máquina
do grupo, com throttling, substituiria isto.

### 5.2 Segurança

| Controle | Como foi verificado |
|---|---|
| CSP com nonce, sem `eval` nem script inline | `security-hardening.test.ts` (unitário, 3 casos: produção, hash do tema, dev); cabeçalho `Content-Security-Policy` visto em produção |
| Cabeçalhos HSTS, `nosniff`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` | `lgpd-encryption.test.ts`; `curl -I` em produção |
| Limite de tentativas (login, cadastro, redefinição de senha) | `security-hardening.test.ts` (3 casos), `password-reset.test.ts`; tabela `RateLimit` no Postgres, vale em todas as instâncias |
| Cifra em repouso e rotação de chave | `lgpd-encryption.test.ts`; `security-hardening.test.ts` (`scripts/reencrypt.ts` idempotente; chave anterior decifra e marca como antiga) |
| Controle de acesso por papel | `lgpd-access.test.ts` (33), `session-orphan.test.ts`, papel relido no banco a cada acesso (`requirePageRole`) |
| OAuth só com e-mail verificado | `security-hardening.test.ts` (GitHub, LinkedIn) |
| Rotas internas protegidas | `lgpd-access.test.ts` (sem `CRON_SECRET` = recusa); `security-hardening.test.ts` (compara o `Bearer` inteiro) |
| Segredos fora do repositório | **GitGuardian** obrigatório na `main` (check verde no PR #30); passo do `ci.yml` que falha se `.env`, `.playwright-mcp/` ou dump entrar no git |
| Migrations seguras | `check-migrations.test.ts` (48) e passo do CI: RLS e nada destrutivo |
| Revisões de código e de segurança | A equipe revisa cada branch com três agentes (código, segurança e qualidade) antes do merge. **Os resultados não estão anexados nem consolidados neste relatório**; recomenda-se reunir os links dos PRs para a banca |

Não testado: teste de intrusão, varredura de dependências (`pnpm audit`) e análise estática de segurança (SAST).

### 5.3 LGPD

| Direito ou obrigação | Teste |
|---|---|
| Cifra de dado sensível (art. 46) | `lgpd-encryption.test.ts` |
| Acesso restrito a quem precisa (RN004) | `lgpd-access.test.ts`, `resume-access.test.ts` |
| Exportação dos dados do titular (art. 18, II) | `lgpd-rights.test.ts` ("entrega perfil decifrado… não leva hash, casos ocultos, notas") |
| Exclusão de conta (art. 18, VI) | `lgpd-rights.test.ts` (confirmação exata; apaga o banco e os objetos do bucket; falha no bucket não impede) |
| Minimização (art. 6º, III) | `lgpd-encryption.test.ts`: tokens do OAuth não são gravados; log de erro sem mensagem com dado pessoal |
| Aviso de privacidade (art. 9º) | Página `/privacidade`, captura em `telas/privacidade-*.png`; sem teste de conteúdo |

Pendências de LGPD: o prazo de guarda (spec 012) ainda é proposta e não está implementado; o item FR-909 da spec 009
(export com os dados da ficha) espera o OK do orientador.

### 5.4 Disponibilidade e recuperação

Veja a seção 8. O backup semanal cifrado (banco e currículos) rodou com sucesso em 15, 22 e 29/11/2026. **A restauração
a partir desse backup não foi exercitada neste relatório**; o job só confere que o arquivo abre.

---

## 6. Usabilidade

### Heurísticas de Nielsen checadas

| Heurística | O que foi observado | Onde |
|---|---|---|
| Visibilidade do estado | Compatibilidade só aparece com currículo; "correção em andamento" quando o sandbox falha; contagem por etapa no painel | `job-match.spec.ts`, `dashboard.spec.ts` |
| Linguagem do usuário | Mensagens de erro em português com próximo passo; `<html lang="pt-BR">` em todas as telas | `error-codes.spec.ts`, `mensagens-de-erro.test.ts`, medições |
| Controle e liberdade | `callbackUrl` volta ao ponto de origem; deslogado volta à vaga depois do login | `login.spec.ts`, `application.spec.ts` |
| Prevenção de erros | Confirmação para substituir currículo e para excluir conta; vaga publicada trava a edição | `profile.spec.ts`, `lgpd-rights.test.ts`, `job-lock.test.ts` |
| Reconhecimento em vez de memorização | Filtros visíveis, estados vazios que orientam ("explorar vagas", "envie o currículo") | `my-applications.spec.ts`, `job-match.spec.ts` |
| Mensagens de erro úteis | Erro em linha com `aria-invalid`; senha errada e e-mail inexistente dão a mesma mensagem | `login.spec.ts` |
| Consistência | Design system único (`src/components/ui`); revisão de design em `docs/revisao-design.md` | revisão manual |
| Estética minimalista | Capturas em `telas/` | revisão manual |

### Verificações automáticas nas 10 telas principais (1280 e 360 px)

Script de Playwright sobre o DOM renderizado ([`medicoes.json`](evidencias-sprint3/medicoes.json)):

- **Sem rolagem horizontal** em nenhuma tela, nas duas larguras (`scrollWidth − clientWidth = 0`).
- **Um `<h1>` por tela**, `lang="pt-BR"`, nenhuma imagem sem `alt`, nenhum botão sem nome acessível.
- **Um campo sem rótulo** em `/perfil` (nas duas larguras). Provavelmente o `input[type=file]` do currículo; a causa não foi investigada e o campo não foi corrigido.
- **1 a 3 links ou botões por tela com área menor que 24 × 24 px.** Não é exigência do WCAG A, mas ficaria abaixo do critério de tamanho de alvo do WCAG 2.2 AA (2.5.8).

### O que não foi testado

- **Leitor de tela** (NVDA, VoiceOver, TalkBack): nenhum teste manual.
- **Navegação só por teclado** de ponta a ponta: não houve teste dedicado (os testes e2e usam papéis e rótulos, o que ajuda, mas não prova a ordem do foco).
- **Contraste de cor**: não medido de forma automática; o tema escuro tem revisão visual, não auditoria.
- **Usuários reais**: nenhum teste de usabilidade com candidatos ou recrutadores. As heurísticas acima são avaliação de especialista feita pela própria equipe.
- **Navegadores além do Chromium** e dispositivos físicos: não testados (o Playwright usa só o Chromium; 360 px é emulação de largura).

---

## 7. Responsividade

Capturas tiradas do ambiente local, com banco semeado (`pnpm db:seed`), em 1280 × 800 px e 360 × 740 px, na dobra
inicial da página. Pasta [`evidencias-sprint3/telas/`](evidencias-sprint3/telas/): 22 arquivos, `<tela>-1280.png` e
`<tela>-360.png`, incluindo também `vaga-detalhe`. Os links de cada par estão na tabela da seção 5.1.

Resultado: nas 10 telas principais e na página de uma vaga, nenhuma rolagem horizontal em 360 px; no painel do
recrutador o conteúdo empilha em uma coluna e o menu vira ícone. Os 57 cenários e2e passam nas duas larguras, o que
cobre os fluxos (não só o layout).

Limites: as capturas mostram só a primeira tela, não a página inteira, e estados de erro e de diálogo não foram
fotografados.

---

## 8. Instalação, implantação e CI

### CI (`.github/workflows/ci.yml`)

Passos: bloqueio de `.env`/dump no git, `pnpm install --frozen-lockfile`, `prisma generate`, `pnpm lint`,
`tsc --noEmit`, `schema.prisma` contra as migrations, guarda de migrations, `pnpm test` (Vitest) e build no job `check`; o Playwright roda no job `e2e`, em Postgres e Mailpit de serviço. Obrigatórios na `main`: `check`, `e2e` e **GitGuardian**.

Últimos runs na `main` ([lista completa](https://github.com/daviferreira-dev/CLTech/actions)):

| Quando (UTC) | Run | Resultado |
|---|---|---|
| 27/11 17:50 | [CI — PR #31](https://github.com/daviferreira-dev/CLTech/actions/runs/46044887425) | ❌ `e2e` falhou em `playwright install --with-deps chromium`; `check` ✅ |
| 19/11 21:41 | [CI — PR #30](https://github.com/daviferreira-dev/CLTech/actions/runs/44621337833) | ✅ |
| 18/11 03:30 | [CI — PR #29](https://github.com/daviferreira-dev/CLTech/actions/runs/44230842963) | ✅ |
| 14/11 19:13 | [CI — PR #28](https://github.com/daviferreira-dev/CLTech/actions/runs/43630930619) | ✅ |
| 14/11 18:53 | [CI — PR #27](https://github.com/daviferreira-dev/CLTech/actions/runs/43629089243) | ✅ |

No PR #31, antes do merge, os checks ficaram: `check` ✅, `e2e` ✅, GitGuardian ✅, Vercel ✅. A falha posterior na `main`
ocorreu na instalação do navegador no runner; **recomenda-se reexecutar o job** para a `main` voltar a ficar verde.

### Implantação (Vercel)

Produção em `https://cltech-3aq.vercel.app`. O deploy sai do merge na `main`; o `build` roda `prisma generate`,
`scripts/migrate-production.mjs` e `next build`. Passo a passo e variáveis em `docs/deploy-vercel.md`; reversão em
`docs/incidente.md` (Instant Rollback). Em 20/11/2026 (antes do PR #31) as rotas `/`, `/entrar` e `/vagas` responderam 200, `/perfil`
307 (redireciona ao login) e `/api/recruiter/dashboard` 401.

### Smoke de produção (`smoke-producao.yml`)

Confere `/` (200), `/entrar` (200), `/vagas` (200), `/perfil` (307) e `/api/recruiter/dashboard` (401), com até 5
tentativas por rota. Gatilhos: depois de cada deploy, a cada 6 h e manualmente. Das 51 execuções registradas, 28
rodaram e **as 28 passaram**; as outras 23 foram `skipped`, porque o evento `status` da Vercel dispara várias vezes
por deploy e o filtro só deixa passar o de sucesso na `main`. Exemplos:
[30/11 08:42](https://github.com/daviferreira-dev/CLTech/actions/runs/46384004962),
[29/11 20:42](https://github.com/daviferreira-dev/CLTech/actions/runs/46307978748),
[29/11 07:41](https://github.com/daviferreira-dev/CLTech/actions/runs/46239154340).

### Backup

[Backup do banco](https://github.com/daviferreira-dev/CLTech/actions/runs/46279149332), domingo 06:17 UTC, dump
cifrado mais os currículos cifrados; última execução em 29/11/2026, ✅.

### Instalação em máquina limpa

No worktree desta execução foram executados `pnpm install --frozen-lockfile` (16,5 s) e `pnpm prisma generate`; o roteiro
completo está em `docs/manual-execucao.md`. Não foi feita instalação do zero numa máquina sem o projeto.

---

## 9. Regras de negócio (RN)

| ID | Regra | Testes | Status |
|---|---|---|---|
| RN001 | Toda triagem passa pela avaliação automática antes do RH | `evaluation-on-apply.test.ts` (4), `matching-score.test.ts` (7) | ✅ |
| RN002 | Vaga só publica com stack e requisitos | `job-publish.test.ts` (6), `job-lock.test.ts` (7); `job-builder.spec.ts` | ✅ |
| RN003 | Score da avaliação é imutável | `evaluation-immutable.test.ts` (trigger no banco), `evaluation-decision-immutable.test.ts` | ✅ |
| RN004 | Dado sensível só para Recrutador e Administrador | `lgpd-access.test.ts` (33), `resume-access.test.ts`, `session-orphan.test.ts`; `login.spec.ts` (permissões) | ✅ |
| RN005 | Feedback por e-mail ao candidato | `email-notifications.test.ts`, `stage-email-template.test.ts`, `email-resolve.test.ts`, `mailer-retry.test.ts`, `email-template.test.ts`; `avaliacao-rh.spec.ts`, `email-templates.spec.ts` (e-mail lido no Mailpit) | ✅ Implementado e verificado em ambiente local. Sem `SMTP_*` configurado o envio fica desligado; não foi verificado se a produção tem SMTP configurado |
| RN006 | Tentativa única no teste de código | `code-test.test.ts` ("a segunda submissão é recusada, inclusive direto no banco") | ✅ |
| RN007 | Um perfil por e-mail | `auth.test.ts` (duplicado, normalização), `login.spec.ts` | ✅ |

---

## 10. Problemas encontrados durante a execução

| Achado | Situação |
|---|---|
| Rodar o e2e no banco de desenvolvimento reaproveitado (23 vagas publicadas, "Vaga E2E …" de runs anteriores) fez `job-match.spec.ts` falhar nas duas telas: a vaga do seed fica fora da primeira página da listagem. Num banco novo e semeado, como o do CI, passa | Não é defeito do código; o teste depende de banco limpo. Documentar em `docs/manual-execucao.md` ou criar o banco do e2e à parte (como o CI faz) |
| `tests/e2e/fixtures/cv-valido.pdf` tem 47 bytes sem texto; o `pdf-parse` responde `Invalid PDF structure` e o currículo fica `FAILED` | Os testes passam porque só conferem a aceitação do arquivo. Falta um teste com PDF real |
| `.env` local aponta o SMTP para um servidor real. Num primeiro e2e, sem `SMTP_HOST` apontado para o Mailpit, os e-mails dos testes iriam para fora | Na execução final o SMTP foi apontado para o Mailpit. Recomenda-se registrar no manual: nos testes, sempre `SMTP_HOST=localhost` e `SMTP_PORT=1025` |
| O run de CI do PR #31 na `main` falhou na instalação do Chromium | Falha de infraestrutura, não de teste; reexecutar o job |
| Campo sem rótulo em `/perfil` e alvos de toque < 24 px | Ver seção 6; não corrigidos |

---

## 11. Lacunas, em resumo

| Não testado | Por quê e o que falta |
|---|---|
| Leitor de tela e teclado | Sem teste manual; fazer um roteiro curto com NVDA no fluxo de candidatura |
| Carga (CT-RNF03, 50 usuários) | Sem ferramenta de carga configurada; usar k6 contra o ambiente local ou de preview |
| Lighthouse e desempenho com throttling | Não havia o Lighthouse no ambiente; foi medido apenas o tempo local. Recomenda-se rodar no Chrome da máquina e anexar o relatório |
| Usuários reais | Nenhum teste de usabilidade; marcar 3 a 5 sessões com candidatos e recrutadores |
| Execução real no Judge0 e CT-RNF06 | Os testes usam sandbox simulado; falta submeter código com laço infinito e com rede ao Judge0 |
| Disponibilidade de 95 % (CT-RNF02) | O smoke roda de 6 em 6 h; não há medição contínua |
| Restauração do backup | O backup roda; ninguém restaurou num banco vazio para provar |
| Login real GitHub e LinkedIn | Foram testados o redirecionamento e as regras de e-mail verificado, não o provedor de verdade |
| Limites exatos (5 MB do currículo, 8 caracteres da senha) | Só valores bem fora do limite |
| PDF com texto real | Fixture sem conteúdo |
| Specs 011 e 012 | Sem código na `main`, portanto sem teste |
| Estudo de esforço (FR-1008) | Protocolo definido em `linha-de-base.md`; medições pendentes |
| Cron do resumo diário em produção | Não foi verificado se executa e se o e-mail chega |
| Pentest, `pnpm audit`, SAST | Não executados |
| Contraste, Firefox, Safari, dispositivos físicos | Não testados |
