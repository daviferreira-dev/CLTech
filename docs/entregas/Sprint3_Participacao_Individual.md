# Sprint 3: Participação individual (cartão 14)

Projeto Integrador II (ADS/UNISENAI, 2º sem. 2026). Repositório `daviferreira-dev/CLTech`.

## Como ler este documento

- **Responsabilidades**: vêm dos responsáveis dos cartões do Trello (Sprints 1 e 2), do cartão do MVP da Sprint 3 e de `specs/DIVISAO-EQUIPE.md`.
- **Commits**: `git log --all` em 2026-11-30. Nomes e e-mails diferentes da mesma pessoa foram somados. Contam-se só commits **sem os de merge**. Os de merge (35 do Davi e 2 do Cassiano) ficam de fora das contagens principais.
- **PRs**: `gh pr list`, 31 PRs (#1 a #31), todos mergeados: #1 a #30 foram **abertos pela conta do Davi** e o #31 pela conta do Cassiano (`Cassian0S0ares`). Parte do trabalho dos demais entrou sem PR próprio, então número de PRs não mede a autoria do código.
- **PRs depois desta contagem** (todos de 30/11, mergeados): #32 a #39, #42 e #43 abertos pela conta do Davi; #40 (matriz de rastreabilidade v3.1) pela conta `CapitainPrice`; #41 (READMEs, backlogs e status das specs) pela conta do Cassiano. O dono da conta `CapitainPrice` deve se identificar e incluir o PR na própria seção.
- **Revisões**: as APIs do GitHub não mostram nenhuma revisão (`reviews`) nem comentário de revisão humano nos PRs. Nos #1 a #30 só há comentários dos bots Vercel e GitGuardian. Por isso **ninguém tem "PRs revisados" registrados**.
- **Uso de IA**: parte dos commits do Davi foi feita com o Claude Code. Cinco commits aparecem com autor "Claude" (3 deles com committer Claude); são trabalho do Davi com IA e estão contados à parte, **não somados** ao Davi nem a outra pessoa.
- Não há e-mails neste documento. Nada aqui é estimativa: o que não tem registro está dito como tal.

## Davi Ferreira da Cunha

- **Papel**: integração, repositório e base técnica. Autor das specs 009 e 012 (prazo de guarda dos dados); mantém o CI, a Vercel e as migrations.
- **Entregas (Trello e divisão)**: ERS (com Vinícius e Pedro); RF, RNF e RN priorizados (com Vinícius); fluxos textuais (com João Vitor); DER e dicionário de dados (com João Vitor); repositório e README; código base da Sprint 2; MVP da Sprint 3 (com João Vitor e Cassiano). Na divisão de 07/11 respondeu pela spec 009 (avaliação do RH) e, na rodada seguinte, pelo prazo de guarda dos dados (LGPD) e pelo reenvio de e-mail.
- **Commits**: 50 (sem merges), de 2026-09-14 a 2026-11-19, mais 35 de merge e 5 com autor "Claude" feitos na mesma frente de trabalho. Principais:
  - docs: `f04f61d` Sprint 1, `43e2393` ajustes da ERS, `8f5dd18` proposta da demanda, `b81720d` Sprint 2 (ERS v1.1, diagramas, API, testes), `99a6a2e` README e sumário da ERS.
  - código: `2f8cf4c` identidade visual e login GitHub/LinkedIn, `386b85f` deploy na Vercel, `be0464a` revisão de design, tema escuro e E2E de login, `008e46a` primeiro login com GitHub, `f47d7db` visão geral das vagas, `00bcace` modelos de e-mail por fase, `e1c8ea9` esqueci minha senha, `5db89d2` foto de perfil, `915fbe6` spec 009 (motivo de reprovação, lote, ficha), `330b344` e-mail com nova tentativa, `e3116b9` vaga legível pelo Google, `9d424fb` transições na interface.
  - specs: `7eea387` specs 009 a 011, `d3069c1` spec 012.
- **PRs**: 30 abertos (#1 a #30), todos mergeados, de 2026-10-30 a 2026-11-19, entre eles #19 (009 avaliação RH), #23 (e-mail com nova tentativa), #24 (spec 012), #25, #27 e #30 (CI, e2e, backup, smoke), #26 (JobPosting). Muitos vêm de branches `claude/...`, feitas com IA. Revisões registradas: nenhuma.

## Vinícius Rodrigues Vilaça

- **Papel**: requisitos e qualidade (documentação).
- **Entregas (Trello)**: ERS (com Davi e Pedro); RF, RNF e RN priorizados (com Davi); cenários dos RNF (com Pedro).
- **Commits**: **0** no repositório. A contribuição está nos documentos de requisitos (ERS em `docs/entregas/_versoes/CLTech - ERS v1.1.docx` e v2.0), sem autoria própria no Git.
- **PRs**: 0 abertos, 0 revisados registrados.

## Pedro Henrique Dias Brito

- **Papel**: requisitos e qualidade (documentação).
- **Entregas (Trello)**: ERS (com Davi e Vinícius); cenários dos RNF (com Vinícius).
- **Commits**: **0**. A contribuição está em documento, sem autoria própria no Git.
- **PRs**: 0 abertos, 0 revisados registrados.

## João Vitor Charleaux

- **Papel**: modelagem (casos de uso, classes, DER).
- **Entregas (Trello e MVP)**: fluxos textuais (com Davi); casos de uso e classes; DER e dicionário de dados (com Davi); MVP da Sprint 3 (com Davi e Cassiano).
- **Commits**: **0** com autoria no Git. Os diagramas e o dicionário ficaram em `docs/` e foram versionados pelo Davi (`b81720d`, `1e27fc5`). Não há registro de código do MVP no nome dele.
- **PRs**: 0 abertos, 0 revisados registrados.

## Cassiano Luiz Brandes Soares

- **Papel**: integração, rastreabilidade e frente de funcionalidades (perfil, LGPD, teste técnico, indicadores).
- **Entregas**: diagrama de sequência e matriz de integração (Trello); MVP da Sprint 3 (com Davi e João Vitor); spec 010 (velocidade e indicadores) na divisão de 07/11.
- **Commits**: 27 (sem merges), de 2026-10-15 a 2026-11-27, mais 2 de merge, com 5 nomes de autor diferentes (Cassiano, cassiano, Cassian0s0ares, Cassiano Luiz Brandes Soares, Cassiano Soares). Principais:
  - `bb163b4`, `36f3345`, `529de93` primeiras telas e funções (15 a 19/10, mensagens curtas);
  - `63a1625` a `e04a93e` design system e fatias do candidato, recrutamento e autenticação (Fases 1 a 5, 20/10);
  - `32413d8` teste técnico de código e correção automática (spec 005);
  - `b845a95`, `5ef8eec`, `0a20e10` auditoria LGPD e direitos do titular (spec 006);
  - `78480f2` matriz de rastreabilidade e manual de execução;
  - `f1eb9ba`, `2babf46` perfil profissional (spec 007);
  - `bfc44a9` tempo médio, candidatos parados e tempo por vaga (spec 010, 11/11);
  - `25496a1` resumo diário dos candidatos parados por e-mail, `9b67d26` card da meta por período de publicação, `8e231bf` correção do filtro do painel, `03580a1` variáveis da spec 010 documentadas (27/11).
- **Spec 010 entregue**: FR-1001 a FR-1007, na `main` pelo PR #31 (27/11). Pela descrição do PR, o FR-1008 (estudo de esforço) ficou de fora, pois depende da medição da equipe.
- **PRs**: 1 aberto e mergeado por ele, #31 (velocidade e indicadores). O trabalho anterior entrou na `main` sem PR na conta dele. Revisões registradas: nenhuma.

## Guilherme Emanuel Gonçalves

- **Papel**: estabilidade, testes e acabamento da Sprint 2; frente de transparência ao candidato.
- **Entregas**: spec 011 (candidato e transparência) e detecção de cola no teste de código, ambas na divisão de 07/11 como responsabilidade dele; não há cartão do Trello listado em nome dele nesta tarefa.
- **Commits**: 7, todos de 2026-10-19 a 2026-10-20: `e22a44a` pipeline parcial em edições concorrentes, `6f1dc6a` telas não quebram com falha da API, `7c9cfdf` responsividade 360px a 1280px, `ff58bde` suíte de integração não apaga o banco, `501d4ff` fechamento da Sprint 2, `d4ceaa2` sessão órfã devolve 401, `f2fbb9a` especificação da Sprint 3.
- **Observação**: a spec 011 foi atribuída a ele, mas **não há commit dela** no nome dele até hoje.
- **PRs**: 0 abertos, 0 revisados registrados.

## Resumo

| Integrante | Commits (sem merges) | PRs abertos / revisados | Entregas |
|---|---|---|---|
| Davi Ferreira da Cunha | 50 (+35 merges, +5 com autor "Claude") | 30 / 0 registrados | ERS, RF/RNF/RN, fluxos, DER e dicionário, repositório e README, código base S2, MVP S3, spec 009 e 012 |
| Vinícius Rodrigues Vilaça | 0 (documentos) | 0 / 0 | ERS, RF/RNF/RN, cenários dos RNF |
| Pedro Henrique Dias Brito | 0 (documentos) | 0 / 0 | ERS, cenários dos RNF |
| João Vitor Charleaux | 0 (documentos e diagramas) | 0 / 0 | Fluxos, casos de uso, classes, DER, dicionário, MVP S3 |
| Cassiano Luiz Brandes Soares | 27 (+2 merges) | 1 / 0 registrados | Sequência, matriz de integração, MVP S3, specs 005 a 007 e 010 |
| Guilherme Emanuel Gonçalves | 7 | 0 / 0 | Estabilidade e testes S2, spec da S3 |

**Limites**: o Git mede só código e documentos versionados. Participação em reuniões, revisão informal e documentos feitos fora do repositório não aparecem aqui e não foram acrescentados.
