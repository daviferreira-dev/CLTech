# ERS: o que mudou da v1.1 para a v2.0

**Data**: 20/11/2026 · **Arquivos**: `docs/entregas/_versoes/CLTech - ERS v2.0.docx` (e o `.pdf` gerado a partir
dele), substituídos pela v2.1 (seção no fim deste arquivo). A v1.1 foi movida para `docs/entregas/_versoes/CLTech - ERS v1.1.docx`, como já tinha sido feito
com a v1.0. O PDF da v1.1 continua em `docs/entregas/`.

A v2.0 mantém a estrutura da v1.1 (mesmas seções, tabelas e figuras). Só mudam os trechos abaixo,
para o documento descrever o sistema que está na `main` depois do PR #30.

| Seção | O que mudou | Por quê | Evidência |
|---|---|---|---|
| Capa | "Versão 1.1" → "Versão 2.0" | Versão final da Sprint 3 | — |
| Histórico das revisões | Linha 20/11/2026, versão 2.0 | Registro da revisão | — |
| 1.2.5 Justificativa | Parágrafo novo: o protótipo roda com custo zero em planos gratuitos, com os limites no Apêndice B.5 | A tabela de viabilidade é a projeção de produção; faltava dizer como o protótipo roda de fato | `docs/deploy-vercel.md`, seção 7 |
| 1.3 Siglas | Entradas 24 a 28: SMTP, JWT, RLS, CI, Judge0 | Termos usados no texto novo | — |
| RF01 | A1: login social só com e-mail confirmado pelo provedor; primeiro login com GitHub já conecta o portfólio e mostra a foto. Novos A4 (esqueci minha senha, link de 1 hora e uso único; troca de senha logado) e A5 (limite de tentativas) | Implementados na Sprint 3 | PRs #6, #7, #13, #15; `src/server/auth/password.ts`, `src/server/auth/rate-limit.ts`; `password-reset.test.ts`, `oauth-login.test.ts` |
| RF02 | A3: arquivos acima de 4,5 MB são recusados pela hospedagem gratuita | Limite do Vercel Hobby, menor que os 5 MB do requisito | `docs/deploy-vercel.md`, seção 7 |
| RF03 | Passo 4: o percentual é gravado nos gatilhos e, na consulta, calculado só para os pares que ainda não têm valor, sem alterar o já gravado. Passo novo: e-mail de candidatura recebida | PR #28 (vaga ou candidato novo aparecia sem percentual); RN005 implementada | `computeMissingMatches` em `src/server/matching/recompute.ts`; `matching-recompute.test.ts` |
| RF04 | Passo 4 cita a tela "Desafios": o Administrador mantém o catálogo e o Recrutador o consulta (só `ADMIN` cria e edita, `src/app/api/recruiter/challenges/route.ts`). Passo novo: modelo de e-mail por etapa. Novo A4: encerramento da vaga (manual ou ao aprovar na última etapa), reprovando quem estava em andamento | Implementados na Sprint 3 | PR #12; `src/server/jobs/closeStragglers.ts`; `job-close-on-approval.test.ts`, `stage-email-template.test.ts` |
| RF05 | Passo 1: aviso por e-mail. Passo 3: linguagens aceitas (Python, JavaScript, TypeScript, Java, C++, Go) | RN005; deixar explícito o que o sandbox executa | `CODE_LANGUAGES` em `src/lib/codeTest.ts` |
| RF06 | Passo 1: o sandbox é o Judge0; no protótipo, o serviço público `ce.judge0.com` | A VM própria (D2) não foi provisionada | `src/server/sandbox/index.ts`, PR #30 |
| RF07 | Passo novo: "Visão geral das vagas" com funil, gargalo e filtros por status, recrutador, período e título | Implementado na Sprint 3 | PR #11; `src/server/jobs/overview.ts`; `jobs-overview.test.ts`, `jobs-overview.spec.ts` |
| RF07 (spec 010) | Três passos novos: card da meta (tempo médio do anúncio à proposta contra a referência de 45 dias, com filtro de período), lista de candidatos parados (mais de 7 dias na etapa, separando quem espera o RH de quem espera o candidato) e resumo diário por e-mail às 8h. A visão geral ganha o tempo por etapa. Histórico, B.3 e B.4 atualizados: spec 010 concluída, exceto o estudo de esforço do FR-1008 | PR #31, merge em 27/11/2026 | `src/server/jobs/{metrics,stalled,digest}.ts`, `src/lib/velocity.ts`, `vercel.json`; `velocidade-indicadores.test.ts`, `recruiter-digest.test.ts`, `recruiter-digest-email.test.ts`, `velocidade-indicadores.spec.ts`; `docs/entregas/linha-de-base.md` |
| RF08 | Passo 4: ficha de entrevista padronizada; motivo obrigatório ao reprovar e retorno opcional ao candidato. Novo A3: decisão em lote (até 20) | Spec 009 | PR #19; `src/server/applications/{interview-evaluation,bulk-decision}.ts`; `avaliacao-rh.test.ts`, `avaliacao-rh.spec.ts` |
| RF09 | Passo 5: "Convidar para nova vaga" só abre a lista de vagas; convite por e-mail não implementado | A v1.1 dizia que dependia do e-mail da Sprint 3; o e-mail veio, o convite não | `src/app/(recruiter)/recrutamento/candidatos/CandidateSearch.tsx` |
| RNF01 | Acrescenta limite de tentativas e cabeçalhos de segurança (HSTS, CSP) | Implementados na Sprint 3 | PR #6; `src/middleware.ts`, `src/lib/csp.ts`, `next.config.ts`; `security-hardening.test.ts` |
| RNF05 | Acrescenta que o código do teste é executado por serviço externo, informado no aviso de privacidade | Consequência do Judge0 público | `src/app/(public)/privacidade/page.tsx` |
| RNF06 | Acrescenta que, no protótipo, o isolamento é o do Judge0 público | Idem | `docs/deploy-vercel.md` |
| RN005 | "Adiado para a Sprint 3" → implementado por SMTP: candidatura recebida, avanço de etapa, aprovação, reprovação com retorno, vaga encerrada; modelos editáveis; até 3 tentativas | Implementada na Sprint 3 (D6 trocou o Resend por SMTP) | PRs #12, #23; `src/server/email/*`; `email-notifications.test.ts`, `mailer-retry.test.ts`, `email-templates.spec.ts` |
| Seção 5, figuras | As 9 figuras foram trocadas pelos diagramas atualizados na Sprint 3: casos de uso (2 partes), classes, sequências 5.3.1 a 5.3.3, DER e atividades 5.5.1 e 5.5.2. As legendas não mudam. O texto cita `docs/diagramas/` (e o `LEIA-ME.md`) como lugar das imagens e das fontes editáveis, no lugar do `.drawio` da Sprint 1 | Os diagramas da v1.1 não mostravam o e-mail, a ficha, a visão geral, o encerramento da vaga nem as tabelas novas | `docs/diagramas/*.png` e `*_mermaid.txt` |
| 5.1 Casos de uso | Texto refeito para a figura nova: casos do candidato (inclui "Recuperar e Alterar Senha" e "Receber E-mails do Processo"), parágrafo novo com os casos do recrutador, "Candidatar-se à Vaga" com cinco `<<include>>`, novos `<<extend>>`, "Enviar E-mails do Processo" no lugar de "Enviar Feedback ao Candidato", nove associações do Recrutador | Descrever o que a figura mostra | `docs/diagramas/Casos_de_Uso_*_mermaid.txt` |
| 5.4 DER | "19 tabelas" → "25 tabelas", citando as quatro novas; Session e VerificationToken passam a aparecer no diagrama, sem uso (sessão JWT) | Tabelas `EmailTemplate`, `InterviewEvaluation`, `RateLimit`, `PasswordResetToken`; o DER novo mostra todas as tabelas | `prisma/schema.prisma`, `docs/diagramas/DER_mermaid.txt` |
| Apêndice B | Título passa a "Sprints 2 e 3". B.1 ganha 6 decisões (Judge0 público, SMTP, compatibilidade na consulta, migrations automáticas com RLS, backup semanal, ficha e motivo). B.3 ganha os ajustes da v2.0. B.4: RN005 concluída, RF05/RF06 com Judge0 público e 5 itens novos (specs 010, 011, 012, FR-909, convite). B.5 novo: limitações conhecidas | Registrar decisões e escopo da Sprint 3 | `Sprint3_Backlog_Final.md`, `Sprint3_Limitacoes_e_Evolucao.md` |
| Apêndice C | Linhas da Sprint 2 identificadas e duas linhas da Sprint 3: 402/402 em 49 arquivos (179 de unidade em 19 arquivos e 223 de integração em 30) com 80,2% de cobertura na lógica de servidor, e 114/114 no e2e (57 cenários × 2 tamanhos de tela) | Resultados da execução de 30/11/2026, na `main` com o PR #31 | `docs/entregas/Sprint3_Relatorio_Testes.md`, seção 1 |
| Revisão de coerência (23/11) | B.1: "Administrador e Recrutador com a mesma permissão" vira "o mesmo acesso aos dados sensíveis" (a RN004 só iguala isso; desafios são do Administrador). B.1: RLS ligado por migration em todas as tabelas, com checagem do CI para tabelas novas. 5.4 e RNF05: a lista de dados cifrados ganha `Application.rejectionFeedback` e `InterviewEvaluation.comment`. Cronograma, Semana 3: "Python substituído por TypeScript, ver D11" | Alinhar o texto ao código e à migration de RLS em andamento noutra branch | `prisma/schema.prisma`, `src/server/crypto.ts`, `scripts/check-migrations.ts` |

## O que não mudou (de propósito)

- **Tabela de viabilidade (1.2.4)**: continua sendo a projeção de produção; o custo real do protótipo foi
  acrescentado no texto da justificativa.
- **Requisitos e classificação (2.4)**: nenhum requisito foi criado nem removido; RN005 segue "Desejável".
- **Cronograma (3.1)**: é o planejamento; a execução real está no backlog final.
- **Figuras do protótipo (seção 4)**: continuam as da v1.1.
- **Sequência de autenticação** (`Sequencia_3_Autenticacao.png`): fica fora da ERS, como registra o
  `docs/diagramas/LEIA-ME.md`. A seção 5.3 continua com três sequências.
- **RF07 / D4**: o texto continua dizendo "sujeita ao aval do orientador", porque não há registro do aval.
- **Sumário**: é um campo do Word; atualizar com F9 ao abrir o arquivo (o PDF já saiu atualizado).

## v2.0 → v2.1 (30/11/2026)

**Arquivos**: `docs/entregas/CLTech - ERS v2.1.docx` e `.pdf`. A v2.0 foi movida para `docs/entregas/_versoes/`.

Cassiano e Vinícius fizeram em paralelo uma revisão chamada "1.2" (29/11), mas a partir do texto da v1.1. Por isso ela não tinha o conteúdo da Sprint 3: recuperação de senha, limite de tentativas, decisão em lote, encerramento da vaga, meta de tempo, custo zero, siglas novas, testes da Sprint 3 e diagramas atualizados. A v2.1 parte da v2.0 e traz só o que a 1.2 tinha de novo:

| Seção | O que mudou | Origem |
|---|---|---|
| Capa | "Versão 2.0" → "Versão 2.1"; numeração dos integrantes "01 –" → "01." | 1.2 |
| Histórico das revisões | Coautores na linha 1.1 (Guilherme e Cassiano); novas linhas 1.2 e 2.1 | 1.2 |
| 1.2.3 Missão | Sai "em pelo menos 50%"; entra "proporcionando uma seleção mais ampla" | 1.2 |
| RF01-A3 | "preencher" → "preenche" | 1.2 |
| RFs, RNFs, casos de teste e apêndices | Pontuação padronizada: "[RF 01]:", "A1.", "CT001:", "Apêndice A:" | 1.2 |
| 3.1 Cronograma | "03/Ago - 09/Ago" → "03/Ago a 09/Ago" | 1.2 |
| Apêndice A | Link do repositório no GitHub | 1.2 (o título estava sem conteúdo) |
| 5.4 DER | Entra a figura, que faltava desde a v2.0: as 6 páginas de `docs/diagramas/01_DER_PNG/` (visão geral e uma página por assunto) | — |
| Apêndice C | Nova linha com o CI final da `main` (443 Vitest e 124 e2e, 30/11), igual ao slide de qualidade da apresentação, e uma frase dizendo que é esse o resultado que vale | revisão final |
| Registro de mudanças | Parágrafo da versão 2.1 | — |
| Sumário | Regerado no Word | — |

**O que não veio da 1.2:** os diagramas da seção 5. Os da 1.2 são os da Sprint 2, com a nota "RN005: e-mail ainda não implementado". O Apêndice D também não veio, porque só tinha o título: as limitações continuam no B.5.
