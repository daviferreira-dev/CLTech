# Deploy na Vercel — passo a passo

Publica a aplicação em `https://<projeto>.vercel.app`, usando o mesmo banco e o mesmo storage
do Supabase que já funcionam localmente. Tempo estimado: 15 minutos. Custo: zero (plano Hobby).

O que **não** roda na Vercel: a execução de código do teste técnico. Ela vai para o Judge0
público (`https://ce.judge0.com`, serviço externo; o aviso de privacidade informa isso).
Sem `SANDBOX_URL`, o candidato consegue abrir o desafio e submeter; a correção fica "pendente"
até ela existir. `SANDBOX_URL="local"` é ignorado em produção.

O repositório já traz o que dá para deixar pronto:

| Arquivo | O que faz |
|---|---|
| `vercel.json` | Fixa a função em **São Paulo (`gru1`)**, perto do banco em `sa-east-1` (RNF03 ≤ 3 s) |
| `.env.vercel.local` | Variáveis de produção prontas para colar, geradas do `.env`. **Não versionado** (`.gitignore` cobre `*.local`); existe só na máquina de quem gerou |

---

## 1. Antes de começar

- [ ] `git pull` feito e `vercel.json` commitado e enviado (`git push`). A Vercel publica o que
      está no GitHub, não o que está na sua máquina.
- [ ] Nada a fazer com as migrações: o build de **produção** aplica sozinho (ver
      "Migrações automáticas" abaixo). Não precisa de variável nova (passo 3).
- [ ] **Nunca rode o seed (`pnpm db:seed` / `prisma db seed`) no banco de produção.** Ele cria
      candidatos, vagas e contas fictícias com senha pública. O seed é só para o banco local.

## 2. Criar o OAuth App do GitHub para produção

O OAuth App do GitHub aceita uma única URL de retorno, e a atual aponta para `localhost`.
Crie um segundo app só para produção:

1. https://github.com/settings/developers → **New OAuth App**
2. **Application name**: `CLTech (produção)`
3. **Homepage URL**: `https://cltech-3aq.vercel.app` (ajuste depois se a Vercel der outro nome)
4. **Authorization callback URL**: `https://cltech-3aq.vercel.app/api/auth/callback/github`
5. **Register application** → anote o **Client ID** → **Generate a new client secret** e anote o segredo.

**LinkedIn** (opcional): no app do LinkedIn, em *Auth → Authorized redirect URLs*, adicione
`https://cltech-3aq.vercel.app/api/auth/callback/linkedin`. O LinkedIn aceita várias URLs, então a
de `localhost` continua valendo. Se não for usar, apague `LINKEDIN_ID` e `LINKEDIN_SECRET` do
arquivo de variáveis: vazio esconde o botão.

## 3. Preparar o arquivo de variáveis

Abra `.env.vercel.local` e troque os três valores marcados com `TROCAR`:

| Variável | Valor |
|---|---|
| `GITHUB_ID` / `GITHUB_SECRET` | os do OAuth App de **produção** (passo 2) |
| `NEXTAUTH_URL` | `https://cltech-3aq.vercel.app` (a URL final do projeto, sem barra no fim) |

O resto já vem do `.env`, com um ajuste: o `DATABASE_URL` usa a **porta 6543** do pooler do
Supabase com `?pgbouncer=true&connection_limit=1`, o modo recomendado para funções
serverless. Na porta 5432 (a do `.env` local), várias funções abertas ao mesmo tempo esgotam
as conexões do plano gratuito.

**Migrações no build:** o pooler da porta 6543 (modo transaction) pode travar o
`prisma migrate deploy`. Por isso o build de produção monta sozinho a URL de migração a partir do
`DATABASE_URL`: mesmo host, usuário e senha, porta **5432** (session pooler) e sem
`pgbouncer=true`/`connection_limit`. Só funciona com o pooler do Supabase
(`*.pooler.supabase.com:6543`). Não é preciso saber a senha nem criar variável nova. A aplicação
continua usando o `DATABASE_URL` normal.

Opcional: `DIRECT_URL`, **só em Production** (não marque Preview), tem prioridade sobre essa
conta. Use se o banco sair do pooler do Supabase.

| Variável | Valor |
|---|---|
| `DIRECT_URL` (opcional) | Supabase → **Connect** → *Session pooler* (porta **5432**, sem `?pgbouncer=true`). Não é a do `.env` local, que aponta para o Postgres do Docker |

Se o arquivo não existir (outra máquina), monte-o a partir da tabela:

| Variável | Valor |
|---|---|
| `DATABASE_URL` | a do `.env`, trocando `:5432/` por `:6543/` e acrescentando `?pgbouncer=true&connection_limit=1` |
| `AUTH_SECRET` | igual ao `.env` |
| `ENCRYPTION_KEY` | **igual ao `.env`**. Outra chave torna ilegíveis os telefones, currículos e códigos já gravados |
| `GITHUB_ID` / `GITHUB_SECRET` | os do OAuth App de **produção** |
| `GITHUB_COLLECTION_TOKEN` | igual ao `.env` (coleta de portfólio com limite de requisições maior) |
| `STORAGE_ENDPOINT`, `STORAGE_BUCKET`, `STORAGE_ACCESS_KEY`, `STORAGE_SECRET_KEY` | iguais ao `.env` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | iguais ao `.env` (e-mails ao candidato, RN005). Vazios desligam o envio sem quebrar nada |
| `NEXTAUTH_URL` | a URL pública do projeto |
| `LINKEDIN_ID` / `LINKEDIN_SECRET` | opcional |
| `CRON_SECRET` | opcional (ver item 7). Sem ele, os dois crons (prazos vencidos e resumo diário ao recrutador) ficam desligados |
| `SANDBOX_URL` / `SANDBOX_TOKEN` | `https://ce.judge0.com` e token vazio (Judge0 público); sem `SANDBOX_URL` a correção fica pendente |
| `HIRING_BASELINE_DAYS` | opcional, spec 010: `45` (referência de mercado, conta em `docs/entregas/linha-de-base.md`). Vazio: o card "Do anúncio à proposta" mostra só o tempo atual, sem percentual |
| `HIRING_BASELINE_LABEL` | opcional: `Referência de mercado · Ford/Datafolha 2026 (ponto médio)`. Vazio: "Referência de mercado" |
| `STALLED_CANDIDATE_DAYS` | opcional: dias na mesma etapa para o candidato contar como parado (painel, visão geral e resumo diário). Vazio: `7` |

Cadastre `HIRING_BASELINE_DAYS` e `HIRING_BASELINE_LABEL` antes de apresentar a meta: sem elas o
card não compara com a referência.

Não vão para a Vercel: `AI_SERVICE_URL` e `GEMINI_API_KEY` (sem uso; a triagem roda no
próprio Next.js, decisão D11) e `SANDBOX_ALLOW_LOCAL`.

## 4. Importar o projeto na Vercel

1. https://vercel.com/signup → entrar com a conta do GitHub.
2. **Add New… → Project** → escolha o repositório `CLTech` → **Import**.
3. Na tela de configuração, deixe tudo no padrão: Framework **Next.js**, Build Command
   `pnpm build` (já roda `prisma generate` e, em produção, as migrações), Install Command padrão.
4. Abra **Environment Variables**, clique no campo da primeira variável e **cole o conteúdo
   inteiro** do `.env.vercel.local`: a Vercel separa as variáveis sozinha. Confira se apareceram
   todas e se nenhuma ficou com `TROCAR`.
5. **Deploy**. O primeiro build leva de 2 a 4 minutos.

A região já vem de `vercel.json`; não precisa mexer em *Settings → Functions*.

## 5. Ajustes depois do primeiro deploy

1. **URL**: se a Vercel deu um nome diferente de `cltech-3aq.vercel.app`, atualize `NEXTAUTH_URL`
   (Settings → Environment Variables), as duas URLs do OAuth App do GitHub e, se usar, a do
   LinkedIn. Depois: **Deployments → ⋯ → Redeploy**. Variável alterada só vale após redeploy.
2. **Região**: em Deployments → (deploy) → **Functions**, confirme `gru1`.

## 6. Conferir que funcionou

Na URL pública:

- [ ] `/vagas` abre sem login (vazia até o primeiro recrutador publicar uma vaga).
- [ ] **Primeiro recrutador ou administrador:** crie a conta pelo cadastro normal (`/cadastro`) e
      promova o papel com um UPDATE pontual no SQL Editor do Supabase:

      ```sql
      UPDATE "User" SET role = 'RECRUITER' WHERE email = '<email-do-recrutador>';  -- ou 'ADMIN'
      ```

      Confira que o UPDATE afetou exatamente 1 linha. Depois, o login dessa conta cai em `/recrutamento`.
- [ ] Cadastro de um candidato novo, envio de um currículo **PDF** em `/perfil`: o perfil aparece
      pré-preenchido. Se aparecer "não foi possível ler o currículo", ver o item 8.
- [ ] Candidatura a uma vaga e o percentual de compatibilidade aparecendo na lista.
- [ ] Recrutador avança a candidatura de etapa: o candidato recebe o e-mail (se SMTP configurado).
- [ ] "Entrar com GitHub" funciona.
- [ ] O cadeado do navegador mostra HTTPS (RNF01).

## 7. Limitações conhecidas no plano gratuito

| Limite | Efeito | O que fazer |
|---|---|---|
| Corpo de requisição de 4,5 MB | Currículo entre 4,5 e 5 MB é recusado pela Vercel antes de chegar ao sistema | Aceitável na demonstração; registrar se o professor testar com arquivo grande |
| Cron só 1 vez por dia, com até 59 min de atraso (plano gratuito; o limite é de 100 crons por projeto) | As rotas `/api/internal/code-tests/expire` e `/api/internal/recruiter-digest` exportam `GET` (que chama o `POST`) e estão agendadas em `vercel.json`, uma vez por dia cada; o resumo sai por volta das 8h de Brasília | O prazo também expira sempre que o candidato ou o recrutador abrem o desafio, então o atraso de até um dia não afeta ninguém. Os parados também aparecem no painel a qualquer hora |
| Judge0 público (`ce.judge0.com`) fora do ar ou sem `SANDBOX_URL` | Teste de código não é corrigido (fica "pendente") | Esperar o serviço voltar ou apontar `SANDBOX_URL` para um Judge0 próprio |
| Supabase gratuito pausa após inatividade | Toda rota com banco falha | Restaurar o projeto no painel do Supabase antes de apresentar |
| Tempo máximo de função (exige **Fluid compute ligado**, teto de 300 s no Hobby) | Sem Fluid compute o teto cai para 60 s e o build recusa `maxDuration` maior | Conferir em Settings → Functions; ver "Tempo de execução e limites" abaixo |

### Tempo de execução e limites

O projeto `cltech-3aq` está com Fluid compute ligado (timeout padrão de 300 s). As rotas que executam ou corrigem código declaram `maxDuration`:

| Rota | `maxDuration` | Por quê |
|---|---|---|
| `POST /api/me/applications/[id]/code-test/run` | 120 s | Casos visíveis; o orçamento interno é de 90 s (`RUN_BUDGET_MS`) |
| `POST .../code-test/submit`, `GET .../code-test`, página `/desafios/[applicationId]`, `GET /api/recruiter/applications/[id]`, `/api/internal/code-tests/expire` | 300 s | Disparam ou retomam a correção em segundo plano; o orçamento da correção é de 240 s (`GRADING_BUDGET_MS`) |

Se o orçamento acabar, nada se perde: a execução de teste devolve o crédito ao candidato (resposta 503) e a correção volta para a fila, sendo retomada na próxima consulta.

**Uma execução por vez:** a trava fica na coluna `Candidate.codeRunStartedAt`. Ela é solta no fim da execução e expira sozinha em 3 minutos (`RUN_LOCK_MS`) se a função morrer no meio. Se um candidato reclamar de "Já existe uma execução sua em andamento" por mais de 3 minutos, isso é um bug, não algo para destravar à mão.

**Limites de uso por usuário** (tabela `RateLimit`, janela de 15 minutos, resposta 429):

| Ação | Limite |
|---|---|
| Envio de currículo | 10 |
| Conectar o GitHub ou sincronizar uma conta externa | 5 |

## 8. Problemas comuns

| Sintoma | Causa provável | Solução |
|---|---|---|
| Build falha com `ERR_PNPM_OUTDATED_LOCKFILE` | `package.json` mudou sem atualizar o `pnpm-lock.yaml` | `pnpm install` local e commitar o lockfile |
| Build falha com `@prisma/client did not initialize yet` | `prisma generate` não rodou | Confirmar que o Build Command é o padrão (`pnpm build`) |
| Build falha com `[migrate] Não deu para montar a URL de migração` | `DATABASE_URL` de Production não é o pooler do Supabase na 6543, e não há `DIRECT_URL` | Corrigir o `DATABASE_URL` (passo 3) ou criar `DIRECT_URL` em Production; depois Redeploy. O deploy anterior segue no ar |
| Build falha no `prisma migrate deploy` | Migração com erro de SQL, ou banco pausado | Ler o log do build; o deploy anterior segue no ar. Ver "Migrações automáticas" |
| Erro 500 com `column ... does not exist` | Migração não aplicada (deploy de Preview, que não migra) | Fazer o deploy de produção, ou `prisma migrate deploy` manual (ver "Migrações automáticas") |
| Login com GitHub volta com erro `redirect_uri` | URL de retorno do OAuth App diferente da URL do projeto | Corrigir o passo 2 |
| Login com senha volta para `/entrar` sem erro | `AUTH_SECRET` ausente ou diferente | Conferir a variável e fazer Redeploy |
| `too many connections` / `max clients reached` nos logs | `DATABASE_URL` na porta 5432 | Usar a porta `6543` com `?pgbouncer=true&connection_limit=1` (passo 3) |
| Todo PDF cai em "não foi possível ler" | O worker do PDF não foi junto no deploy | Já tratado em `next.config.ts` (`outputFileTracingIncludes`); se acontecer, ver os logs da função `/api/me/resume` |
| E-mail não chega | SMTP vazio, ou senha normal do Gmail em vez de "senha de app" | Ver os comentários de SMTP no `.env.example` |

Logs: Project → **Logs** (filtrar por rota).

## 9. Migrações automáticas

O `pnpm build` roda `scripts/migrate-production.mjs` entre o `prisma generate` e o `next build`:

| Onde | O que acontece |
|---|---|
| Vercel, **Production** (`VERCEL_ENV=production`) | `prisma migrate deploy` usando a `DIRECT_URL`, ou, sem ela, o `DATABASE_URL` com a porta trocada de 6543 para 5432. O log mostra só host e porta, nunca a senha. Se falhar, o build para e o deploy anterior continua no ar |
| Vercel, **Preview** | Não migra. O Preview usa o mesmo banco de produção, e migração de branch não revisada lá seria pior. Um Preview com migração nova pode dar erro 500 até o merge na `main` |
| Local, CI, testes | Não faz nada (use `pnpm prisma migrate dev` / `migrate deploy` como sempre) |

Cuidados:

- A migração roda **antes** do `next build`. Se o `next build` falhar depois, o banco fica uma
  migração à frente do código no ar. Por isso as migrações devem ser aditivas (criar tabela ou
  coluna, nunca apagar ou renomear no mesmo deploy que muda o código). O CI barra migration
  destrutiva sem `-- destrutiva-aprovada: <motivo>` (ver CONTRIBUTING).
- As migrações aplicadas à mão em 07/11 têm o checksum calculado com quebra de linha Windows
  (CRLF), e a Vercel lê os arquivos com quebra Linux (LF). Testado: o `migrate deploy` não confere
  checksum de migração já aplicada, só aplica as pendentes. Não precisa mexer em nada.
- Para aplicar à mão (emergência) sem saber a senha: Deployments → ⋯ → **Redeploy** do último
  deploy de produção. Quem tiver a URL de session pooler de produção pode rodar, **sem** gravá-la no
  `.env`: `DATABASE_URL="<url porta 5432>" pnpm prisma migrate deploy`.

## 10. Incidente, rollback e backup

Smoke falhou, produção quebrou, migration estragou dados, ou é preciso restaurar o backup
semanal do banco: [docs/incidente.md](incidente.md). Lá também estão os passos para ligar o
backup (secrets `BACKUP_DATABASE_URL` e `BACKUP_PASSPHRASE`).
