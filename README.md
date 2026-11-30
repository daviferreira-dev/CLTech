<div align="center">

# CLTech

**Triagem automática, decisão humana.**

Plataforma de recrutamento técnico: o candidato se inscreve, o sistema analisa o perfil e aplica
um teste de código que se corrige sozinho, e o recrutador decide com dados na mão.

[![CI](https://github.com/daviferreira-dev/CLTech/actions/workflows/ci.yml/badge.svg)](https://github.com/daviferreira-dev/CLTech/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/daviferreira-dev/CLTech?label=release)](https://github.com/daviferreira-dev/CLTech/releases)
![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma)

**[cltech-3aq.vercel.app](https://cltech-3aq.vercel.app/)**

</div>

> Projeto Integrador II do curso de Análise e Desenvolvimento de Sistemas, Faculdade de
> Tecnologia SENAI Taubaté (UNISENAI), 2026, para a demanda da **3aq Tecnologia**.

---

## Índice

- [O que é e para quem é](#o-que-é-e-para-quem-é)
- [O problema da 3aq](#o-problema-da-3aq)
- [Funcionalidades](#funcionalidades)
- [Tecnologias e arquitetura](#tecnologias-e-arquitetura)
- [Como rodar](#como-rodar)
- [Testes e CI](#testes-e-ci)
- [LGPD e segurança](#lgpd-e-segurança)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Documentação](#documentação)
- [Como contribuir](#como-contribuir)
- [Equipe](#equipe)

---

## O que é e para quem é

O CLTech é uma aplicação web que organiza todo o processo seletivo de programadores: da vaga publicada
até a aprovação, passando por triagem de currículo, análise do GitHub, teste técnico de código e
entrevistas. Ele tem três tipos de usuário:

| Papel | O que faz no sistema |
|---|---|
| **Candidato** | Monta o perfil, envia o currículo, se candidata, faz o teste de código e acompanha cada etapa |
| **Recrutador** (RH da 3aq) | Cria vagas e pipelines, vê o funil, avalia candidatos e decide quem avança |
| **Administrador** | Tudo do recrutador, mais o cadastro do catálogo de desafios de código |

A decisão final é sempre de uma pessoa. O sistema automatiza só o que é repetitivo.

## O problema da 3aq

A 3aq contrata programadores o tempo todo, e o processo era manual:

| Dor | Consequência |
|---|---|
| O RH lê centenas de currículos um a um | Bons talentos caem por currículo mal escrito, não por falta de competência |
| Programadores sêniores param para corrigir testes | Os projetos da própria empresa atrasam |
| Dados de candidatos espalhados em e-mails e pastas | Ninguém sabe quem já se candidatou antes |
| Cada avaliador tem um critério | A escolha não é justa nem puramente técnica |

O CLTech responde a cada uma: triagem automática por compatibilidade, correção automática do teste, um
cadastro único de candidatos e fichas de entrevista com os mesmos critérios para todos. O score de
compatibilidade é calculado por regras próprias, sem IA generativa externa: é auditável, reproduzível e
**imutável** depois de emitido (RN003).

## Funcionalidades

### Candidato

- Cadastro com e-mail e senha ou login com **GitHub** (LinkedIn opcional); recuperação e troca de senha
- Perfil profissional completo, com **preenchimento automático pelo currículo** (PDF ou DOCX)
- Busca de vagas com filtros e candidatura com o **percentual de compatibilidade** do perfil com a vaga
- Acompanhamento das candidaturas etapa por etapa, com e-mail a cada mudança
- **Teste técnico de código** no navegador: tentativa única, até 20 execuções de teste, prazo contado no
  servidor e correção automática com casos ocultos
- Direitos do titular (LGPD): baixar os próprios dados e excluir a conta

### Recrutador e administrador

- Criação de vagas e montagem do **pipeline de seleção** (análise de currículo, teste de código, GitHub,
  entrevistas, proposta final), com e-mail configurável por etapa e **biblioteca de modelos de e-mail**
- **Painel de recrutamento** com o funil, o tempo por etapa e o gargalo, e a **visão geral das vagas** (com o
  tempo por etapa de cada vaga)
- **Indicadores de velocidade**: tempo do anúncio à proposta comparado a uma referência de mercado, lista de
  **candidatos parados** e **resumo diário por e-mail** ao recrutador
- Triagem das candidaturas ordenada pelo score; **decisão em lote** (até 20 por vez)
- Análise detalhada do candidato: perfil, currículo, portfólio do GitHub e resultado do teste
- **Ficha de entrevista padronizada** (mesmos critérios para todos os entrevistadores) e **motivo de
  reprovação** com retorno ao candidato
- Encerrar, **reabrir** e **arquivar** vagas (a arquivada sai das listas e do painel)
- Busca e histórico de candidatos entre todas as vagas
- Catálogo de desafios de código (só o administrador cadastra)

## Tecnologias e arquitetura

| Camada | Tecnologia |
|---|---|
| Aplicação | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS |
| Autenticação | Auth.js (next-auth v5), Argon2id para senhas |
| Validação | Zod |
| Dados | Prisma 6 + PostgreSQL 16 (Supabase em produção; 16 migrations, RLS ligado em todas as tabelas) |
| Arquivos | Storage S3-compatível privado (Supabase Storage em produção; pasta `.storage/` em dev) |
| Execução de código | Judge0 isolado (público em produção; modo local sem isolamento só em dev) |
| E-mail | Nodemailer via SMTP |
| Testes | Vitest (unidade e integração), Playwright (ponta a ponta) |
| Deploy | Vercel, com CI no GitHub Actions |

```mermaid
flowchart LR
    U["Navegador<br/>candidato e recrutador"] --> N["Next.js<br/>telas React"]
    N --> A["API routes<br/>src/app/api"]
    A --> S["Regra de negócio<br/>src/server"]
    S --> P["Prisma"] --> DB[("PostgreSQL")]
    S --> ST[("Storage privado<br/>currículos cifrados")]
    S --> SB["Sandbox Judge0<br/>execução de código"]
    S --> M["SMTP<br/>e-mail ao candidato"]
    S --> GH{{"API do GitHub"}}
```

`src/app/api/` é uma casca HTTP fina; a regra fica em `src/server/`, testável sem subir servidor. Toda rota
responde erro no formato único `{ "error": { "code", "message" } }`. As rotas estão em [docs/api.md](docs/api.md).

**Diagramas** (16 conjuntos: DER, classes, casos de uso, sequência, atividade, estados e arquitetura) em
[`docs/diagramas/`](docs/diagramas/), um PNG por página dentro de cada pasta, com o guia em
[`docs/diagramas/LEIA-ME.md`](docs/diagramas/LEIA-ME.md):

| Diagrama | Pasta |
|---|---|
| Entidade-relacionamento | [01_DER_PNG](docs/diagramas/01_DER_PNG/) |
| Classes | [02_Classes_PNG](docs/diagramas/02_Classes_PNG/) |
| Casos de uso | [Candidato](docs/diagramas/03_Casos_de_Uso_1_Candidato_PNG/) · [Recrutamento](docs/diagramas/04_Casos_de_Uso_2_Recrutamento_PNG/) |
| Sequência | [Criar vaga](docs/diagramas/05_Sequencia_1_Criar_Vaga_PNG/) · [Perfil, currículo e GitHub](docs/diagramas/06_Sequencia_2a_Perfil_Curriculo_GitHub_PNG/) · [Candidatura e triagem](docs/diagramas/07_Sequencia_2b_Candidatura_Triagem_PNG/) · [Autenticação](docs/diagramas/08_Sequencia_3_Autenticacao_PNG/) · [Teste de código](docs/diagramas/09_Sequencia_4_Teste_Codigo_PNG/) · [Decisão do recrutador](docs/diagramas/12_Sequencia_5_Decisao_Recrutador_PNG/) · [Senha](docs/diagramas/13_Sequencia_6_Senha_PNG/) · [LGPD](docs/diagramas/14_Sequencia_7_LGPD_PNG/) |
| Atividade | [Candidatura](docs/diagramas/10_Atividade_1_Candidatura_PNG/) · [Correção](docs/diagramas/11_Atividade_2_Correcao_PNG/) |
| Estados | [15_Estados_PNG](docs/diagramas/15_Estados_PNG/) |
| Arquitetura | [16_Arquitetura_PNG](docs/diagramas/16_Arquitetura_PNG/) |

As decisões técnicas, com as alternativas descartadas, estão em
[`specs/001-portal-candidatura/research.md`](specs/001-portal-candidatura/research.md).

## Como rodar

**Só quer ver funcionando?** Acesse <https://cltech-3aq.vercel.app> (use dados fictícios).

**Rodar no seu computador** (Node.js 24, pnpm, Docker aberto e Git):

```powershell
git clone https://github.com/daviferreira-dev/CLTech.git
cd CLTech
pnpm install
pnpm dev:setup      # .env, Postgres no Docker, migrations e seed
pnpm dev            # http://localhost:3000
```

O `pnpm dev:setup` pode ser repetido sem efeito colateral. As contas de demonstração (recrutador,
administrador e candidato) vêm do seed.

O **[manual de instalação, implantação e execução](docs/manual-execucao.md)** traz o passo a passo completo:
pré-requisitos, `.env`, migrations, seed, e-mail em desenvolvimento (Mailpit), testes, acesso à versão em
nuvem, o roteiro de demonstração e os problemas comuns. Para **publicar** uma cópia na Vercel + Supabase, ver
[docs/deploy-vercel.md](docs/deploy-vercel.md).

## Testes e CI

```powershell
pnpm lint
pnpm test:unit          # Vitest, sem banco
pnpm test:integration   # Vitest, no Postgres de teste (cltech_test)
pnpm test               # unidade + integração
pnpm test:e2e           # Playwright (360 px e 1280 px), contra pnpm build && pnpm start
```

- A suíte de integração dá `TRUNCATE` antes de cada teste: roda só no banco de teste, nunca no de
  desenvolvimento nem no de produção.
- O e2e sobe a aplicação em modo produção e roda em série.
- O **CI** ([`ci.yml`](.github/workflows/ci.yml)) roda a cada push na `main` e em todo PR: higiene do
  repositório (sem `.env` nem dump), lint, `tsc --noEmit`, schema do Prisma × migrations, RLS (todas as tabelas têm RLS ligado por migration) e migrations
  não destrutivas, `pnpm test`, build e, em paralelo, o Playwright. Depois do deploy de produção, um smoke
  test confere as rotas principais.
- Outros fluxos: [smoke de produção a cada 6 h](.github/workflows/smoke-producao.yml) e
  [backup semanal cifrado do banco](.github/workflows/backup-banco.yml) (ver [incidente.md](docs/incidente.md)).
- O relatório da Sprint 3 está em [`docs/entregas/Sprint3_Relatorio_Testes.md`](docs/entregas/Sprint3_Relatorio_Testes.md);
  a ligação requisito → código → teste, em [`docs/rastreabilidade.md`](docs/rastreabilidade.md).

## LGPD e segurança

- **Dados pessoais cifrados** em coluna com AES-256-GCM (`src/server/crypto.ts`); o e-mail fica em claro por
  ser a chave de identidade (RN007).
- **Currículos cifrados** em bucket privado, entregues só pelo servidor a quem tem permissão (RN004).
- **Sem tokens OAuth guardados**: o login por GitHub/LinkedIn grava só o vínculo da conta.
- **Controle de acesso por papel** (candidato, recrutador, administrador), relido no banco a cada chamada e
  provado por teste de matriz de acesso.
- **Logs sem dado pessoal**: erros inesperados são registrados sem a mensagem original.
- **Código de candidato em sandbox** com limite de tempo (RNF06); em produção é executado pelo Judge0 público,
  um serviço de terceiro (o aviso de privacidade informa), nunca na Vercel.
- **Direitos do titular**: exportação dos próprios dados, exclusão definitiva da conta e aviso de privacidade
  em `/privacidade`.
- **Login protegido**: limite de tentativas no login, cadastro e recuperação de senha (por IP e por e-mail,
  janela de 15 min, armazenado no banco), senhas em Argon2id, resposta igual para e-mail existente ou não, e
  CSP nos cabeçalhos.
- **Segredos fora do repositório**: `.env` nunca é versionado e o CI barra o commit de `.env` e de dump.

### Trocar a `ENCRYPTION_KEY`

Telefone, currículos (arquivo e texto extraído), código dos testes técnicos, retorno de reprovação (`Application.rejectionFeedback`) e comentário da ficha de entrevista (`InterviewEvaluation.comment`) ficam cifrados com a
`ENCRYPTION_KEY`. Para trocar a chave sem perder nada:

1. Gere a nova: `openssl rand -base64 32`.
2. No ambiente (`.env` ou Vercel), mova a chave atual para `ENCRYPTION_KEY_PREVIOUS` e ponha a nova em
   `ENCRYPTION_KEY`. A aplicação lê dados das duas e grava só com a nova.
3. Rode `pnpm db:reencrypt` com essas variáveis apontando para o banco e o bucket do ambiente. O script
   re-cifra o que ainda está com a chave antiga e pode ser repetido sem efeito.
4. Quando ele mostrar tudo zerado, apague `ENCRYPTION_KEY_PREVIOUS`.

Detalhes em [`specs/006-lgpd/spec.md`](specs/006-lgpd/spec.md).

## Estrutura de pastas

```text
CLTech/
├── prisma/            Schema, migrações, seed e scripts SQL avulsos
├── src/
│   ├── app/           Telas (App Router) e rotas de API
│   ├── server/        Regra de negócio, sem HTTP (applications, auth, candidates, code-test,
│   │                  email, jobs, matching, sandbox, storage...)
│   ├── components/    UI reutilizável
│   └── lib/           Utilitários (erros, validação, labels)
├── tests/
│   ├── unit/          Vitest sem banco
│   ├── integration/   Vitest com Postgres de teste
│   └── e2e/           Playwright
├── scripts/           dev-setup, migração de produção e checagens de ambiente
├── docker/            Init do Postgres local
├── services/          ai/: só documentação do serviço Python planejado (D11), nada roda dele.
│                      sandbox/: guia e script para instalar o Judge0 numa VM.
│                      A triagem roda em src/server/matching; a correção, em src/server/code-test
├── specs/             Especificações por funcionalidade (Spec Kit); 011 e 012 são propostas ainda
│                      não implementadas
├── docs/              Manual, API, deploy, diagramas e entregas acadêmicas
├── DESIGN.md          Identidade visual: cores, tipografia, componentes
└── .github/           CI, smoke de produção, backup semanal, modelos de issue e PR
```

## Documentação

O índice completo da pasta `docs/` está em [`docs/README.md`](docs/README.md). Os principais:

| Documento | Conteúdo |
|---|---|
| [Manual de instalação, implantação e execução](docs/manual-execucao.md) | Rodar local, acessar a nuvem, implantar, testar |
| [Documentação da API](docs/api.md) | Todas as rotas HTTP, corpos, respostas, erros, limites e cron |
| [Deploy na Vercel](docs/deploy-vercel.md) | Publicação da aplicação |
| [Incidente, rollback e backup](docs/incidente.md) | O que fazer quando a produção quebra |
| [Diagramas](docs/diagramas/LEIA-ME.md) | Casos de uso, classes, DER, sequência e atividade |
| [Rastreabilidade](docs/rastreabilidade.md) | Requisito → spec → código → teste |
| [Relatório de testes da Sprint 3](docs/entregas/Sprint3_Relatorio_Testes.md) | Resultados e evidências |
| [ERS](docs/entregas/) | Especificação de Requisitos de Software, versão final 2.1 em [Word](docs/entregas/CLTech%20-%20ERS%20v2.1.docx) e [PDF](docs/entregas/CLTech%20-%20ERS%20v2.1.pdf) (versões anteriores em `docs/entregas/_versoes/`) |
| [Matriz das unidades curriculares](docs/entregas/Sprint3_Matriz_Unidades_Curriculares.md) | Cada disciplina do curso → onde foi aplicada no projeto → evidência |
| [Modelo de dados](specs/001-portal-candidatura/data-model.md) | Entidades, relações e estados |
| [Banco de dados](docs/entregas/Sprint3_Banco_de_Dados.md) | Modelo, seed e cuidados com o banco |
| [Guia de apresentação](docs/entregas/Sprint3_Guia_Apresentacao.md) | Roteiro da apresentação da Sprint 3 |
| [DESIGN.md](DESIGN.md) | Fonte da identidade visual |

## Como contribuir

Leia o [CONTRIBUTING.md](.github/CONTRIBUTING.md). Em resumo: branch a partir da `main`, commits no
padrão `feat|fix|docs(escopo): ...`, testes passando e PR com o modelo do repositório.

## Equipe

Projeto Integrador II:

- Cassiano Luiz Brandes Soares
- Davi Ferreira da Cunha
- Guilherme Emanuel Gonçalves
- João Vitor Charleaux
- Pedro Henrique Dias Brito
- Vinícius Rodrigues Vilaça

**Orientação:** Prof. Wesley Fioreze · **Demanda:** 3aq Tecnologia, via SAGA
