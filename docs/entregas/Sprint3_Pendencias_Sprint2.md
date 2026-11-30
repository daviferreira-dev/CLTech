# Pendências da Sprint 2 e como foram resolvidas

**Critério 2 da rubrica da Sprint 3:** "Pendências da Sprint 2 resolvidas".
**Revisado em:** 30/11/2026, com base na `main` depois do PR #44.

## De onde vem esta lista

A equipe não recebeu uma devolutiva escrita da Sprint 2. Por isso, esta lista reúne tudo o que a própria equipe registrou como pendente ao fechar a Sprint 2 (26/10/2026):

- `docs/entregas/Sprint2_Dificuldades_Decisoes.md`: mudanças de escopo com situação "decidir", "emendar a ERS" ou "falta";
- `docs/entregas/Sprint2_Relatorio_Testes.md`: limitações conhecidas;
- ERS v1.1, Apêndice B: divergências entre o texto e os diagramas, e decisões que aguardavam aval.

Se o orientador tiver apontado outros pontos em sala, eles entram como linhas novas nesta tabela.

## Resumo

| Situação | Quantidade |
|---|---|
| Resolvida | 8 |
| Resolvida em parte (com limitação registrada) | 1 |
| Ainda depende do orientador | 1 |

Além dessas 10, a seção seguinte traz 3 pontos fracos da Sprint 2 que a equipe percebeu depois e também corrigiu.

## Pendências e evidências

| # | Pendência registrada na Sprint 2 | O que foi feito na Sprint 3 | Evidência | Situação |
|---|---|---|---|---|
| 1 | **RN005, retorno por e-mail:** adiado, sem provedor de e-mail | E-mail por SMTP: candidatura recebida, avanço de etapa, teste liberado, aprovação, reprovação com retorno e vaga encerrada. Modelos editáveis pelo recrutador e até 3 tentativas quando o envio falha | PRs #12 e #23; `src/server/email/`; `tests/integration/email-notifications.test.ts`, `tests/unit/mailer-retry.test.ts`; ERS v2.1, RN005 | Resolvida |
| 2 | **Sandbox real (D2):** faltava a máquina do Judge0; os testes usavam sandbox simulado | O código do candidato roda de verdade no Judge0, com limite de tempo e memória. Dá para trocar por um Judge0 próprio mudando só `SANDBOX_URL` | PR #30; `src/server/sandbox/index.ts`; `tests/integration/code-test.test.ts`; ERS v2.1, RF06 e RNF06 | Resolvida em parte: usa o Judge0 **público**, sem garantia de disponibilidade (`Sprint3_Limitacoes_e_Evolucao.md`) |
| 3 | **RF06, passo 5:** a ERS dizia que a correção avança a etapa; o sistema deixa a decisão com o recrutador | ERS emendada | ERS v2.1, RF06 e Apêndice B; `docs/diagramas/LEIA-ME.md` ("Divergências com a ERS: nenhuma aberta") | Resolvida |
| 4 | **RF04-A2:** a ERS falava em reprocessar scores; o sistema trava a vaga publicada | ERS emendada: a vaga publicada trava stack, requisitos e pipeline | ERS v2.1, RF04-A2; `tests/integration/job-lock.test.ts` | Resolvida |
| 5 | **RF05 (D5):** limite de 20 execuções antes da submissão, a registrar na ERS | Registrado na ERS | ERS v2.1, Apêndice B; `src/lib/codeTest.ts` | Resolvida |
| 6 | **D11:** a ERS citava Python/FastAPI para a triagem | ERS diz que a triagem é em TypeScript, dentro da aplicação, e explica por quê | ERS v2.1, 1.2 e Apêndice B (D11); `Sprint3_Matriz_Unidades_Curriculares.md` | Resolvida |
| 7 | **D10:** a ERS falava em "sessão em banco" | ERS diz "sessão JWT" | ERS v2.1, Apêndice B (D10) e siglas | Resolvida |
| 8 | **Divergências ERS × diagramas:** `Candidato` sem `link_github`/`link_lattes`, `Candidatura` sem status, `score_match` com tipos diferentes, `RelatorioIA` sem versão e tipo, vaga sem descrição e requisitos mínimos | Diagramas refeitos a partir do código (`schema.prisma` e serviços); DER com 25 tabelas | PR #38; `docs/diagramas/`; ERS v2.1, seção 5 (figuras novas e DER) | Resolvida |
| 9 | **RF07, passo 4 e D4:** sem comparação com o mês anterior; painel com métricas calculadas em vez de "insights da IA" | O painel ganhou a meta da 3aq (tempo do anúncio à proposta contra a referência de 45 dias), candidatos parados, tempo por etapa, resumo diário e visão geral das vagas | PRs #11 e #31; `src/lib/velocity.ts`, `src/server/jobs/`; `tests/integration/velocidade-indicadores.test.ts` | **Depende do orientador**: a troca dos "insights da IA" (D4) ainda não tem aval registrado (cartão 17 do Trello) |
| 10 | **Testes:** 137 Vitest e 58 e2e; sem medição de cobertura | 443 Vitest e 124 e2e no CI da `main`, cada cenário em 1280 e 360 px; 80% da lógica do servidor coberta | `Sprint3_Relatorio_Testes.md`; [CI da `main`](https://github.com/daviferreira-dev/CLTech/actions/runs/46460732471) | Resolvida |

## Outros pontos fracos da Sprint 2, corrigidos na Sprint 3

Estes não estavam na lista de pendências ao fechar a Sprint 2. A equipe os encontrou depois.

| # | Ponto fraco | O que foi feito | Evidência |
|---|---|---|---|
| 11 | Mensagens de erro técnicas ou em inglês em algumas telas | Mensagens em português, com o que fazer, e tela de erro própria | PR #21; `src/lib/errors.ts`; `tests/unit/mensagens-de-erro.test.ts`, `tests/e2e/error-codes.spec.ts` |
| 12 | RLS ligado à mão no Supabase, fora das migrations | Migration que liga o RLS nas 25 tabelas; o CI barra tabela nova sem RLS | PRs #25 e #33; `prisma/migrations/20261123000000_rls_todas_as_tabelas`; `.github/workflows/ci.yml` |
| 13 | Migrations aplicadas à mão e sem backup | Migrations aplicadas no deploy, backup semanal cifrado do banco e dos currículos, teste de produção a cada 6 horas | PRs #17, #27 e #30; `.github/workflows/backup-banco.yml`, `smoke-producao.yml` |

## Como mostrar na apresentação

Na demonstração, três destas correções aparecem sem gastar tempo extra:

- o e-mail de "candidatura recebida" chegando (item 1);
- o relatório do teste de código corrigido pelo Judge0 (item 2);
- o card "Do anúncio à proposta" no painel (item 9).
