# Manual de instalação, implantação e execução — CLTech

Como instalar, configurar, rodar, publicar, demonstrar e testar a plataforma. Escrito para quem vai
avaliar ou apresentar o projeto sem ter participado do desenvolvimento.

Há três situações, cada uma com sua seção:

| Quero… | Vá para |
|---|---|
| Rodar no meu computador, do zero | [1. Rodar localmente](#1-rodar-localmente-do-zero) |
| Só usar a versão que já está no ar | [2. Acessar a versão em nuvem](#2-acessar-a-versão-em-nuvem) |
| Publicar minha própria cópia (Vercel + Supabase) | [3. Implantar na nuvem](#3-implantar-na-vercel--supabase) |

Depois delas: [roteiro de demonstração](#4-roteiro-de-demonstração-10-min) e
[problemas comuns](#5-problemas-comuns). Para o que cada requisito faz e onde está no código, ver a
[matriz de rastreabilidade](./rastreabilidade.md); para as rotas HTTP, a [documentação da API](./api.md).

---

## 1. Rodar localmente, do zero

Tudo roda no seu computador: banco no Docker, currículos numa pasta local, execução de código em
modo local. Não é preciso Supabase, Vercel nem conta no GitHub. Tempo: cerca de 10 minutos.

### 1.1 Pré-requisitos

| Ferramenta | Versão | Observação |
|---|---|---|
| Node.js | **24** (o `package.json` pede `24.x`) | `node -v` |
| pnpm | 9 ou superior | testado com a 12. Sem pnpm: `npm i -g pnpm` ou `corepack enable` |
| Docker | Docker Desktop ou Engine, **aberto** | sobe o PostgreSQL 16 (e, opcional, o Mailpit) |
| Git | qualquer recente | |

Não é preciso Python. O motor de triagem roda dentro da aplicação Next.js (divergência D11 do ERS). A
pasta `services/` é só documentação da arquitetura planejada (D11): a triagem roda em `src/server/matching` e a correção de código em `src/server/code-test`, com o Judge0 público.

### 1.2 Baixar e instalar

```powershell
git clone https://github.com/daviferreira-dev/CLTech.git
cd CLTech
pnpm install
```

A primeira instalação leva de 20 segundos a alguns minutos. Em seguida, gere o cliente do Prisma
(o projeto não tem `postinstall`):

```powershell
pnpm prisma generate
```

### 1.3 Banco, `.env`, migrations e seed — caminho rápido

```powershell
pnpm dev:setup
```

O `pnpm dev:setup` faz tudo de uma vez:

1. cria o `.env` a partir do `.env.example` (se já existe, guarda o anterior em `.env.backup`, só na
   primeira vez) e aponta `DATABASE_URL` para `localhost:5432/cltech`, os currículos para `.storage/`
   (`STORAGE_ENDPOINT="local"`) e o sandbox para o modo local;
2. gera `AUTH_SECRET` e `ENCRYPTION_KEY` se estiverem vazias e põe valores de teste em `GITHUB_ID`/`GITHUB_SECRET`;
3. sobe o Postgres (`docker compose up -d --wait postgres`) com dois bancos: `cltech` (o app) e
   `cltech_test` (a suíte de integração);
4. aplica as migrations nos dois e roda o seed no `cltech`.

Pode rodar de novo quando quiser: não duplica nada. Para parar o banco: `docker compose stop`. Para
apagar tudo e recomeçar: `docker compose down -v` e `pnpm dev:setup`.

### 1.4 Banco, `.env`, migrations e seed — passo a passo (o que o `dev:setup` automatiza)

Use este caminho se quiser entender cada passo ou usar outro Postgres.

**a) Subir o Postgres**

```powershell
docker compose up -d --wait postgres
```

Cria o contêiner `cltech-postgres` (usuário, senha e banco `cltech`, porta 5432) e, na primeira subida,
o banco `cltech_test`.

**b) Criar o `.env`**

```powershell
Copy-Item .env.example .env
```

Preencha no mínimo:

| Variável | Valor no ambiente local |
|---|---|
| `DATABASE_URL` | já vem certa: `postgresql://cltech:cltech@localhost:5432/cltech` |
| `AUTH_SECRET` | um segredo qualquer: `openssl rand -base64 32` ou, no PowerShell, `[Convert]::ToBase64String((1..32 \| % { Get-Random -Max 256 }))` |
| `ENCRYPTION_KEY` | idem, 32 bytes em base64. Perder esta chave torna irrecuperáveis os dados cifrados (telefones, currículos, códigos) |
| `STORAGE_ENDPOINT` | `local` (grava em `.storage/`); as outras três `STORAGE_*` aceitam qualquer valor, ex. `local` |
| `SANDBOX_URL` | `local` (executa o código na sua máquina, **sem isolamento**; só para desenvolvimento) |
| `GITHUB_ID` / `GITHUB_SECRET` | qualquer texto, ex. `dev-sem-github`. O login com GitHub só funciona com um OAuth App real cujo callback seja `http://localhost:3000/api/auth/callback/github` |
| `NEXTAUTH_URL` | `http://localhost:3000` |

As demais (LinkedIn, SMTP, `CRON_SECRET`) são opcionais e estão na [tabela de variáveis](#113-variáveis-de-ambiente).
**Nunca aponte o `.env` local para o banco de produção.**

**c) Aplicar as migrations e popular o banco**

```powershell
pnpm prisma migrate deploy   # cria as tabelas e a trigger que torna o score imutável
pnpm db:seed                 # 12 usuários, 8 vagas, 10 candidaturas, 12 desafios
```

O seed cria 12 usuários (8 contas de demonstração), 8 vagas (5 publicadas, 1 rascunho, 2 encerradas), 10 candidaturas fictícias e 12 desafios; detalhes em [Sprint3_Banco_de_Dados.md](entregas/Sprint3_Banco_de_Dados.md) §7 e §8. Pode ser rodado de novo sem duplicar nada. **Só para ambiente local: nunca rode o seed em produção.**

> Bancos criados antes da spec 006 (só os do Supabase da equipe) precisam rodar uma vez
> `prisma/scripts/006-limpa-tokens-oauth.sql` no SQL Editor. Num banco novo, ignore.

### 1.5 Subir a aplicação

```powershell
pnpm dev
```

Abra <http://localhost:3000>. Cada alteração no código aparece na hora; a primeira abertura de cada tela
compila sob demanda e é lenta. **Para uma demonstração**, use a versão compilada, que é rápida desde a
primeira abertura:

```powershell
pnpm build
pnpm start
```

### 1.6 Contas de demonstração (criadas pelo seed)

| Papel | E-mail |
|---|---|
| Recrutador | `recrutador@3aq.dev` |
| Administrador | `admin@3aq.dev` |
| Candidato | `candidato.demo@example.com` |

A senha de demonstração é a constante `DEMO_PASSWORD` em `prisma/seed.ts` (o próprio seed a mostra no fim
da execução). Ela vale só para o banco local: **nunca use essas contas, nem essa senha, em produção.**
Você também pode criar um candidato em `/cadastro`. Só o administrador cria e edita desafios do catálogo;
o recrutador apenas os escolhe para as vagas.

### 1.7 E-mails em desenvolvimento (opcional)

Sem `SMTP_HOST`, `SMTP_USER` e `SMTP_PASS` o envio fica desligado e nada quebra. Para ver os e-mails que o
sistema manda (mudança de etapa, aprovação, reprovação, redefinição de senha), suba o
[Mailpit](https://mailpit.axllent.org/):

```powershell
docker run -d --name cltech-mailpit -p 1025:1025 -p 8025:8025 axllent/mailpit --smtp-auth-accept-any --smtp-auth-allow-insecure
```

No `.env`: `SMTP_HOST="localhost"`, `SMTP_PORT="1025"`, e qualquer valor em `SMTP_USER` e `SMTP_PASS`
(o mailer exige os três). Reinicie o `pnpm dev`. As mensagens aparecem em <http://localhost:8025>.

### 1.8 Testes

```powershell
pnpm lint
pnpm test:unit      # Vitest, só unidade, sem banco (segundos)
pnpm test           # unidade + integração (443 testes em 52 arquivos; exige o banco de teste)
```

> **Banco de teste separado.** Os testes de integração dão `TRUNCATE` em todas as tabelas antes de cada
> teste, por isso rodam num Postgres só de teste, nunca no de desenvolvimento nem no Supabase. O
> `DATABASE_URL` vem do `.env.test` (local, não versionado) ou, sem ele, do `.env.test.example`, que
> aponta para `localhost:5432/cltech_test`, o banco que o `docker compose` já cria. Se o banco de teste
> for outro, aplique as migrations nele: `$env:DATABASE_URL="postgresql://…/outro"; pnpm prisma migrate deploy`.
> A suíte se recusa a rodar se esse banco for o mesmo do `.env`.

Para rodar só a auditoria LGPD: `pnpm test -- lgpd`.

**Testes de ponta a ponta (Playwright)**, em 360 px e 1280 px, em série (114 testes: 57 cenários × 2 tamanhos de tela):

```powershell
pnpm exec playwright install chromium   # só na primeira vez
pnpm test:e2e                           # compila (build) e sobe o app sozinho
```

O `pnpm test:e2e` roda `pnpm build && pnpm start` e usa o banco do `.env` (precisa estar migrado e com
seed). Os testes de login esperam o botão do LinkedIn, que só aparece com `LINKEDIN_ID` e `LINKEDIN_SECRET` preenchidos: no `.env`, ponha qualquer valor (o CI usa `ci-sem-linkedin`); sem isso, 4 testes de `login.spec.ts` falham. Se já houver um servidor no ar, ele é reaproveitado; para apontar para outra porta:
`$env:E2E_BASE_URL="http://localhost:3055"` (e inicie o servidor nessa porta com o mesmo `NEXTAUTH_URL`).
O CI
(`.github/workflows/ci.yml`) roda tudo isso a cada push e PR; ver o [README](../README.md#testes-e-ci).

### 1.9 Atalhos `run.bat` e `run.sh`

`run.bat` (Windows) e `./run.sh` (Linux/macOS) instalam o que falta, conferem o `.env`, aplicam
migrations e seed, fazem o build e sobem a aplicação em modo produção local. São uma alternativa ao
passo a passo acima.

### 1.10 Zerar tudo

```powershell
docker compose down -v      # apaga o banco local (o volume)
Remove-Item -Recurse .storage   # apaga os currículos locais
pnpm dev:setup
```

### 1.11 Rotinas diárias (cron)

| Rota | O que faz | Na Vercel (`vercel.json`) |
|---|---|---|
| `POST /api/internal/code-tests/expire` | submete os testes com prazo vencido de quem não voltou à tela | todo dia, `0 6 * * *` UTC |
| `POST /api/internal/recruiter-digest` | manda ao recrutador o resumo dos candidatos parados | todo dia, `0 11 * * *` UTC (≈ 8h de Brasília) |

Local, as duas ficam desligadas se `CRON_SECRET` estiver vazio, e nada as agenda. Para testar, defina um valor qualquer
no `.env` e chame (o e-mail do resumo aparece no Mailpit):

```powershell
curl -X POST http://localhost:3000/api/internal/code-tests/expire -H "Authorization: Bearer <valor do CRON_SECRET do seu .env>"
```

```powershell
curl -X POST http://localhost:3000/api/internal/recruiter-digest -H "Authorization: Bearer <valor do CRON_SECRET do seu .env>"
```

Sem o cabeçalho certo, a resposta é `401`. Detalhes em [api.md](./api.md#rotas-internas-cron).

### 1.12 Execução de código (sandbox)

| `SANDBOX_URL` | Efeito |
|---|---|
| `local` | roda python/javascript/typescript (e java/cpp/go, se a toolchain estiver instalada) **na sua máquina**, sem isolamento. Só dev; ignorado com `NODE_ENV=production`, salvo `SANDBOX_ALLOW_LOCAL=1` (o `run.bat` define), e sempre ignorado na Vercel |
| `https://ce.judge0.com` | Judge0 público, serviço externo, usado na versão em nuvem. Sem token |
| vazio | "Executar testes" e "Submeter" respondem que o ambiente está indisponível; o rascunho fica salvo. Submissão que falhou na correção é retentada a cada consulta, no máximo a cada 5 minutos |

### 1.13 Variáveis de ambiente

Todas estão comentadas no [`.env.example`](../.env.example).

| Variável | Obrigatória | Como obter |
|---|---|---|
| `DATABASE_URL` | sim | local: a do exemplo. Supabase: *Project Settings → Database → Connection pooling* |
| `AUTH_SECRET` | sim | `openssl rand -base64 32` |
| `ENCRYPTION_KEY` | sim | `openssl rand -base64 32` (perdê-la perde os dados cifrados) |
| `ENCRYPTION_KEY_PREVIOUS` | não | só durante a troca de chave (ver README) |
| `GITHUB_ID` / `GITHUB_SECRET` | sim | github.com/settings/developers; callback `…/api/auth/callback/github` |
| `STORAGE_ENDPOINT`, `STORAGE_BUCKET`, `STORAGE_ACCESS_KEY`, `STORAGE_SECRET_KEY` | sim | Supabase → Storage → *S3 Connection* (bucket **privado**); em dev, `STORAGE_ENDPOINT="local"` |
| `NEXTAUTH_URL` | sim | `http://localhost:3000` local; a URL pública em produção |
| `LINKEDIN_ID` / `LINKEDIN_SECRET` | não | vazio esconde o botão do LinkedIn |
| `SANDBOX_URL` / `SANDBOX_TOKEN` | não | ver 1.12 |
| `CRON_SECRET` | não | protege as duas rotas internas de cron (1.11); vazio desliga as duas |
| `HIRING_BASELINE_DAYS` | não | referência de mercado, em dias, do anúncio à proposta (ex.: `45`, ver [linha de base](entregas/linha-de-base.md)). Vazio: o card do painel mostra só o tempo atual |
| `HIRING_BASELINE_LABEL` | não | texto ao lado da referência; vazio: "Referência de mercado" |
| `STALLED_CANDIDATE_DAYS` | não | dias na mesma etapa para o candidato contar como parado; vazio ou inválido: 7 |
| `GITHUB_COLLECTION_TOKEN` | não | token pessoal sem escopo, só para a coleta de portfólio ter limite maior na API do GitHub |
| `DIRECT_URL` | não | só em Production na Vercel, para as migrations do build (ver [deploy](deploy-vercel.md)); local fica vazia |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | não | e-mail ao candidato (RN005). Gmail: `smtp.gmail.com`, 587 e uma *senha de app*. Vazio desliga o envio |

---

## 2. Acessar a versão em nuvem

A versão publicada está em **<https://cltech-3aq.vercel.app>**, na Vercel (aplicação) e no Supabase
(banco e currículos). Não precisa instalar nada, só um navegador.

| Quero ver… | Como |
|---|---|
| A vitrine pública | abra `/vagas`: a listagem e o detalhe das vagas não exigem login |
| O lado do candidato | **Criar conta** (e-mail e senha, ou GitHub), complete o perfil em `/perfil` com um currículo PDF ou DOCX de até 4,5 MB, candidate-se e acompanhe em `/candidaturas` |
| O lado do recrutador | entre com uma conta de recrutador. **As contas de recrutador e administrador de produção não ficam documentadas no repositório**: a equipe entrega o acesso por fora. As contas `@3aq.dev` do seed, se existirem em produção, não podem usar a senha de demonstração |
| O teste de código | o candidato executa e submete no navegador. A correção roda no Judge0 público (`ce.judge0.com`), serviço externo |

Cuidados ao avaliar a versão em nuvem:

- É um ambiente real, com plano gratuito. **Use dados fictícios**: o roteiro da seção 4 cria
  candidaturas de verdade no banco compartilhado.
- O Supabase gratuito **pausa o projeto por inatividade**. Se toda rota que usa banco falhar, peça à equipe
  para restaurar o projeto no painel do Supabase.
- Se o Judge0 público estiver fora do ar, o teste de código aceita a submissão, mas a correção fica
  "pendente" até o serviço voltar.
- A saúde de produção é conferida por um teste automático a cada 6 horas (`.github/workflows/smoke-producao.yml`).
  Em caso de falha, ver o [guia de incidente](./incidente.md).

---

## 3. Implantar na Vercel + Supabase

Resumo; o passo a passo completo, com os problemas comuns e as migrações automáticas, está em
**[deploy-vercel.md](./deploy-vercel.md)**. Tempo estimado: 15 minutos, custo zero (planos gratuitos).

1. **Supabase**: crie um projeto. Anote a *Connection pooling* (banco) e, em *Storage*, crie um bucket
   **privado** e gere as credenciais *S3 Connection*. Em produção, o `DATABASE_URL` usa a porta **6543** do
   pooler com `?pgbouncer=true&connection_limit=1`.
2. **OAuth App do GitHub de produção**: <https://github.com/settings/developers> → *New OAuth App*, com callback
   `https://<seu-projeto>.vercel.app/api/auth/callback/github`. Anote o Client ID e o segredo.
3. **Vercel**: *Add New → Project*, importe o repositório do GitHub. Framework Next.js, build padrão
   (`pnpm build`, que roda `prisma generate`, as migrations de produção e o `next build`). A região `gru1`
   (São Paulo) já vem de `vercel.json`.
4. **Variáveis de ambiente** na Vercel (nunca no repositório): as da [tabela 1.13](#113-variáveis-de-ambiente), com
   `NEXTAUTH_URL` igual à URL pública, `SANDBOX_URL=https://ce.judge0.com` e os valores de produção de cada
   segredo (**gere `AUTH_SECRET` e `ENCRYPTION_KEY` novos, não reuse os locais**). `CRON_SECRET` é opcional: se
   definido, a Vercel o envia sozinha aos dois crons diários.
5. **Primeiro deploy** e depois a conta de recrutador/administrador: **não rode o seed em produção** (ele grava candidatos
   e vagas fictícios). Crie a conta pelo cadastro (`/cadastro`) e promova o papel com um UPDATE pontual no SQL Editor do
   Supabase, com o seu e-mail no lugar do marcador:
   ```sql
   UPDATE "User" SET role = 'RECRUITER' WHERE email = '<EMAIL_DA_CONTA>';  -- ou 'ADMIN'
   ```
6. **Conferir** a lista do passo 6 do `deploy-vercel.md`: `/vagas` pública, login, upload de PDF, candidatura, HTTPS.

Migrations: o build de **produção** as aplica sozinho (`scripts/migrate-production.mjs`); o Preview não migra.
Backup semanal do banco e rollback: [incidente.md](./incidente.md).

---

## 4. Roteiro de demonstração (≈ 10 min)

Use duas janelas: uma normal para o candidato e uma anônima para o recrutador. Valem o ambiente local
(com as contas do seed) e a nuvem (com contas criadas).

1. **Visitante**: abra `/vagas` sem login. A listagem é pública e os filtros vão para a URL. Não aparece
   percentual de compatibilidade.
2. **Cadastro (RF01)**: "Criar conta" leva a `/vagas`. Tente se candidatar ainda sem currículo: a tela pede
   para completar o perfil.
3. **Perfil (RF02)**: em `/perfil`, preencha o telefone e envie um PDF. Conectar o GitHub é opcional. Ao voltar
   a `/vagas`, o percentual de compatibilidade aparece.
4. **Candidatura (RF03, RN001)**: candidate-se a "Desenvolvedor(a) Backend Node.js Júnior". A triagem
   automática roda na hora. Em `/candidaturas` aparece a etapa atual.
5. **Recrutador (RF07)**: entre como recrutador. O painel mostra a contagem de candidaturas por etapa.
6. **Relatório (RF08, RN003)**: abra a candidatura nova. Ela traz score, currículo e GitHub, e não há campo
   para editar a nota. Avance a candidatura até a etapa de teste de código.
7. **Teste de código (RF05, RF06, RN006)**: como candidato, abra "Desafios Técnicos", escreva a solução, use
   "Executar testes" e envie. O reenvio fica bloqueado. **Requer `SANDBOX_URL`**.
8. **Busca (RF09)**: como recrutador, busque o e-mail do candidato em "Candidatos".
9. **Pipeline (RF04, RN002)**: crie uma vaga e tente publicá-la sem tecnologias. A publicação é recusada.
   Complete os campos, publique, e veja que tecnologias e etapas ficam travadas.
10. **Avaliação e decisão**: avance o candidato para uma entrevista (informe data e link da reunião), preencha a
    ficha de entrevista e reprove outro com motivo; o candidato recebe os e-mails (veja no Mailpit, se local).
11. **LGPD (RNF05)**: o rodapé leva ao aviso de privacidade. Em `/perfil`, use "Baixar meus dados" e depois
    "Excluir minha conta" (digite `EXCLUIR`). A sessão termina e a home confirma a exclusão.

---

## 5. Problemas comuns

| Sintoma | Causa provável | O que fazer |
|---|---|---|
| `docker compose` não conecta ao daemon | Docker Desktop fechado | Abra o Docker Desktop e espere ficar verde |
| `container name "/cltech-postgres" is already in use` | Já existe um contêiner `cltech-postgres` de outra cópia do projeto | Reaproveite-o (`docker start cltech-postgres`) e pule a criação, ou remova o antigo (`docker rm -f cltech-postgres`, o que apaga os dados dele) |
| Porta 5432 ou 3000 já em uso | Outro Postgres ou servidor rodando | Pare o outro, ou mude a porta (`pnpm dev -p 3001`; nesse caso ajuste `NEXTAUTH_URL`) |
| `Can't reach database server` | Postgres parado (local) ou projeto Supabase pausado (nuvem) | Local: `docker compose up -d --wait postgres`. Nuvem: restaurar o projeto no painel do Supabase |
| `/vagas` vazia | Banco sem seed | `pnpm db:seed` |
| `@prisma/client did not initialize yet` | `prisma generate` não rodou | `pnpm prisma generate` |
| `EPERM … query_engine-windows.dll.node` no Windows | Outro processo (teste, `pnpm dev`, outro build) está usando o cliente do Prisma | Pare os outros processos e repita |
| `ENCRYPTION_KEY não configurada` / erro ao abrir o perfil | Chave ausente ou diferente da usada para gravar | Use a mesma chave do ambiente que gravou os dados |
| Testes de integração se recusam a rodar | O banco do `.env.test` é o mesmo do `.env` | Aponte o `.env.test` para `cltech_test` |
| "Ambiente de execução indisponível" no desafio | `SANDBOX_URL` vazio ou serviço fora do ar | Esperado sem sandbox. O código do candidato fica salvo |
| Desafio com prazo vencido não é submetido sozinho | Ninguém agendou a rota de expiração | Na Vercel o `vercel.json` já agenda (1 vez por dia). Localmente, chame a rota com `Authorization: Bearer $CRON_SECRET`. Sem isso, a expiração só ocorre quando o candidato volta à tela |
| E-mail não chega | SMTP vazio ou senha normal do Gmail | Local: use o Mailpit (1.7). Gmail: *senha de app* |
| Login com GitHub falha | OAuth App sem o callback certo, ou `GITHUB_ID` de teste | Crie um OAuth App com o callback do ambiente |
| Currículo recusado na nuvem | Arquivo entre 4,5 e 5 MB: a Vercel barra acima de 4,5 MB | Use um arquivo menor |
