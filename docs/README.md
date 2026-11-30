# docs — Documentação da CLTech

Índice da pasta `docs/`. Para uma visão geral do projeto, comece pelo [README da raiz](../README.md).

A documentação **técnica por funcionalidade** (requisitos detalhados, plano, modelo de dados e contratos
de cada spec) fica em [`specs/`](../specs/), não aqui.

```text
docs/
├── README.md                  este índice
├── manual-execucao.md         instalar, implantar e executar
├── deploy-vercel.md           publicar na Vercel + Supabase
├── incidente.md               rollback, backup e o que fazer quando a produção quebra
├── api.md                     documentação final da API
├── rastreabilidade.md         requisito → spec → código → teste
├── revisao-design.md          rodadas de revisão de design e UX
├── diagramas/                 DER, classes, casos de uso, sequência, atividade, estados, arquitetura
├── entregas/                  documentos entregues por sprint
├── prototipo/                 reservada para o protótipo das interfaces
└── superpowers/plans/         planos de implementação gerados no desenvolvimento
```

## Para usar e operar o sistema

| Documento | Para quê |
|---|---|
| [manual-execucao.md](manual-execucao.md) | Rodar localmente do zero, acessar a versão em nuvem, implantar, testar e demonstrar |
| [deploy-vercel.md](deploy-vercel.md) | Passo a passo da publicação na Vercel + Supabase, migrações automáticas e problemas comuns |
| [incidente.md](incidente.md) | Rollback, restauração do backup semanal e roteiro de incidente |
| [api.md](api.md) | Todas as rotas HTTP: papel exigido, corpo, resposta, códigos de erro, limites de uso (429) e rotas de cron |

## Para entender o que foi construído

| Documento | Para quê |
|---|---|
| [rastreabilidade.md](rastreabilidade.md) | Liga cada requisito do ERS à spec, ao código e ao teste que o verifica |
| [diagramas/](diagramas/) | 16 conjuntos de diagramas, um PNG por página em cada pasta. Guia em [`diagramas/LEIA-ME.md`](diagramas/LEIA-ME.md) |
| [revisao-design.md](revisao-design.md) | Decisões de design e UX, rodada a rodada |
| [`../DESIGN.md`](../DESIGN.md) | Fonte da identidade visual: cores, tipografia e componentes |
| [`../specs/`](../specs/) | Uma pasta por funcionalidade, com `spec.md`, `plan.md`, `data-model.md` e contratos |
| [`../specs/001-portal-candidatura/ers-divergences.md`](../specs/001-portal-candidatura/ers-divergences.md) | Pontos em que a implementação difere do ERS, justificados |

## Entregas acadêmicas

Arquivos em [`entregas/`](entregas/), por sprint.

### Sprint 1 — 14/09/2026

| Entregável | Arquivo |
|---|---|
| Documento da demanda | [`PROPOSTA_INICIAL_DEMANDA.pdf`](entregas/PROPOSTA_INICIAL_DEMANDA.pdf) |
| ERS — Especificação de Requisitos de Software (v1.0 e v1.1) | [`CLTech - ERS v1.1.docx`](entregas/_versoes/CLTech%20-%20ERS%20v1.1.docx) · [`CLTech - ERS v1.1.pdf`](entregas/CLTech%20-%20ERS%20v1.1.pdf) · [`_versoes/`](entregas/_versoes/) |
| Diagramas (casos de uso, classes, DER, sequência, atividade) | [`diagramas/`](diagramas/) (reorganizados em 30/11) |

### Sprint 2

| Entregável | Arquivo |
|---|---|
| Relatório de testes | [`Sprint2_Relatorio_Testes.md`](entregas/Sprint2_Relatorio_Testes.md) |
| Dificuldades e decisões | [`Sprint2_Dificuldades_Decisoes.md`](entregas/Sprint2_Dificuldades_Decisoes.md) |

### Sprint 3 — 30/11/2026

| Entregável | Arquivo |
|---|---|
| ERS versão final | [`CLTech - ERS v2.1.docx`](entregas/CLTech%20-%20ERS%20v2.1.docx) · [`CLTech - ERS v2.1.pdf`](entregas/CLTech%20-%20ERS%20v2.1.pdf) (versões anteriores em `entregas/_versoes/`) |
| Linha de base do tempo de contratação (spec 010) | [`linha-de-base.md`](entregas/linha-de-base.md) |
| Mudanças do ERS | [`Sprint3_ERS_mudancas.md`](entregas/Sprint3_ERS_mudancas.md) |
| Guia de apresentação | [`Sprint3_Guia_Apresentacao.md`](entregas/Sprint3_Guia_Apresentacao.md) |
| Relatório de testes | [`Sprint3_Relatorio_Testes.md`](entregas/Sprint3_Relatorio_Testes.md) |
| Backlog final | [`Sprint3_Backlog_Final.md`](entregas/Sprint3_Backlog_Final.md) |
| Limitações e evolução | [`Sprint3_Limitacoes_e_Evolucao.md`](entregas/Sprint3_Limitacoes_e_Evolucao.md) |
| Banco de dados | [`Sprint3_Banco_de_Dados.md`](entregas/Sprint3_Banco_de_Dados.md) |
| Participação individual | [`Sprint3_Participacao_Individual.md`](entregas/Sprint3_Participacao_Individual.md) |
| Rastreabilidade | [`rastreabilidade.md`](rastreabilidade.md) |
| Matriz das unidades curriculares | [`Sprint3_Matriz_Unidades_Curriculares.md`](entregas/Sprint3_Matriz_Unidades_Curriculares.md) |
| Pendências da Sprint 2 e como foram resolvidas | [`Sprint3_Pendencias_Sprint2.md`](entregas/Sprint3_Pendencias_Sprint2.md) |
| Evidências de teste (logs, medições, capturas de tela) | [`evidencias-sprint3/`](entregas/evidencias-sprint3/) |
| Documentação da API | [`api.md`](api.md) |
| Manual de instalação, implantação e execução | [`manual-execucao.md`](manual-execucao.md) |
| README do repositório | [`../README.md`](../README.md) |

## Convenções

- Diagramas versionados como imagem (`.png`, uma por página, em `diagramas/NN_Nome_PNG/`), legíveis no
  GitHub e coláveis no ERS; as fontes editáveis antigas ficam em `diagramas/_backup/`.
- Nomes em português, coerentes com o vocabulário do ERS.
- Todo requisito citado usa o mesmo identificador do ERS (RF01, RN003…).
- Nenhum documento contém segredo, senha real ou dado pessoal; valores sensíveis vão no `.env` ou no
  painel da Vercel.
