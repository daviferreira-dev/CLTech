# Limitações conhecidas e propostas de evolução — CLTech

**Data**: 20/11/2026, atualizado em 30/11/2026 · **Base**: `main` após o PR #40

O que o sistema entregue **não** faz bem hoje, por que ficou assim e o que seria feito numa
próxima versão. Cada item cita onde a limitação está no código ou na documentação. Números de
planos de terceiros (Vercel, Supabase, Gmail) são os publicados pelo provedor e podem mudar;
conferir antes de citar na apresentação.

---

## 1. Judge0 público, sem SLA, com o código do candidato enviado a terceiro

**Situação**: o teste de código roda no Judge0 CE público (`https://ce.judge0.com`), configurado
por `SANDBOX_URL` (`src/server/sandbox/index.ts`, `docs/deploy-vercel.md`, seção 7). A VM própria
prevista na D2 (Oracle Cloud) não foi provisionada; o roteiro existe em `2a9fb16`.

**Efeitos**:
- Serviço gratuito, sem acordo de disponibilidade. Fora do ar, a submissão fica "em correção"
  e é retentada depois (NFR-202 da spec 005), mas o candidato não recebe a nota.
- O código-fonte do candidato sai da infraestrutura do CLTech e vai para um terceiro. O aviso
  de privacidade informa isso (`src/app/(public)/privacidade/page.tsx`), mas contraria o
  Princípio I da constituição ("nenhum dado sai da infraestrutura").
- O isolamento de rede e de arquivos (RNF06) é o do Judge0 público; a equipe não controla nem
  testou isso (CT-RNF06 não executado).

**Evolução**: subir o Judge0 numa VM própria (Oracle Cloud Always Free ou a VM de R$ 70/mês da
tabela de viabilidade) e trocar só a `SANDBOX_URL` e o `SANDBOX_TOKEN`; nada muda no código. Com a
VM, rodar o CT-RNF06 (acesso à rede e laço infinito) e retirar o Judge0 do aviso de privacidade.

## 2. IA em TypeScript em vez de Python (D11)

**Situação**: a demanda pede Python para IA/NLP. A triagem roda em TypeScript dentro do Next.js
(`src/server/matching/score.ts`, `src/server/candidates/resume-parse.ts`), com regras
determinísticas e sem LLM. Registrado em `specs/001-portal-candidatura/ers-divergences.md`, D11.

**Efeitos**: diverge da tecnologia exigida; o "match" compara tecnologias encontradas no
currículo e no GitHub com as da vaga, sem entender sinônimos fora do catálogo
(`src/server/candidates/tech-catalog.ts`) nem contexto ("usei Java há 10 anos").

**Evolução**: se a banca exigir Python, extrair o cálculo para um serviço Python (FastAPI) com o
mesmo contrato de entrada e saída de `computeScore`; `JobMatch` e `Evaluation` não mudam. Um
modelo de linguagem só entraria com aval do orientador, sem dado pessoal enviado a terceiro e
mantendo a nota imutável (RN003).

## 3. E-mail sem domínio próprio, que cai no spam

**Situação**: o envio é por SMTP com Nodemailer (`src/server/email/mailer.ts`), em geral uma
conta Gmail com senha de app (`docs/manual-execucao.md`). Sem `SMTP_*` o envio fica desligado.
Falha temporária tenta de novo até 3 vezes, sem fila (PR #23).

**Efeitos**: sem domínio próprio não há SPF, DKIM e DMARC alinhados ao remetente, e os e-mails
tendem a cair no spam. O Gmail limita o volume diário de uma conta comum. Queda longa do SMTP
perde o e-mail (só vai para o log).

**Evolução**: registrar o domínio `.com.br` já previsto na tabela de viabilidade, usar um
provedor transacional (o Resend da D6, ou outro) com SPF/DKIM/DMARC e, se o volume crescer,
uma fila com nova tentativa (tabela de envios pendentes lida pelo cron).

## 4. Supabase e Vercel nos planos grátis (sem PITR, crons 1 vez por dia)

**Situação** (`docs/deploy-vercel.md`, seção 7; `docs/incidente.md`):
- Supabase grátis não tem backup próprio nem PITR (restauração a um ponto no tempo). O único
  backup é o semanal do `backup-banco.yml`: no pior caso se perde até uma semana de dados.
- Supabase grátis pausa o projeto após inatividade; todas as rotas com banco falham até
  restaurar no painel.
- Vercel Hobby permite cron só 1 vez por dia: a expiração do teste de código
  (`/api/internal/code-tests/expire`, `vercel.json`) roda às 06:00 UTC, e o resumo diário dos
  candidatos parados (`/api/internal/recruiter-digest`, PR #31) às 11:00 UTC (8h de Brasília). O prazo
  do teste também expira quando alguém abre o desafio, então o atraso não muda nota; o resumo não
  pode sair mais de uma vez por dia.
- Vercel Hobby recusa corpo maior que 4,5 MB: currículo entre 4,5 e 5 MB não sobe.

**Evolução**: Supabase Pro (backup diário e PITR) e Vercel Pro (crons mais frequentes e corpo
maior), já orçados na tabela de viabilidade (R$ 140 e R$ 110 por mês). Enquanto isso, rodar o
backup à mão antes de qualquer mudança arriscada no banco.

## 5. Preview da Vercel usando o banco de produção

**Situação**: os deploys de Preview (cada PR) usam o mesmo `DATABASE_URL` da produção e não
aplicam migrations (`docs/deploy-vercel.md`, seção 9; `specs/DIVISAO-EQUIPE.md`, combinado 4).

**Efeitos**: testar um PR no Preview grava dados de teste no banco real; um PR com migration
nova dá erro 500 no Preview até o merge; um bug num Preview pode estragar dados de produção.

**Evolução**: criar um segundo projeto Supabase (grátis) só para Preview, com o `DATABASE_URL`
de Preview apontando para ele, e deixar o `migrate-production.mjs` aplicar migrations também
nesse banco. Assim migration nova é testada antes do merge.

## 6. Limites de escala

**Situação**: o sistema foi feito para o protótipo (dezenas de usuários) e não passou por teste
de carga (CT-RNF03 não executado).

| Ponto | Limite atual | Onde |
|---|---|---|
| Conexões com o banco | Pooler com `connection_limit=1` por função | `docs/deploy-vercel.md`, passo 3 |
| Compatibilidade na lista de vagas | Calculada na leitura para as vagas que ainda não têm `JobMatch` do candidato | `src/server/matching/recompute.ts` (`computeMissingMatches`) |
| Execução de código | 1 execução por vez por candidato, 20 por teste, 128 MB de memória, sandbox público compartilhado | `src/lib/codeTest.ts`, `src/server/sandbox/index.ts` |
| E-mail | Envio dentro da requisição, sem fila; limite diário da conta SMTP | `src/server/email/mailer.ts` |
| Limite de tentativas de login | Tabela `RateLimit` no próprio banco | `src/server/auth/rate-limit.ts` |
| Armazenamento | Banco e Storage do Supabase no plano grátis | `docs/deploy-vercel.md` |

**Evolução**: rodar o CT-RNF03 com k6 (50 usuários em `/vagas` e `/recrutamento`) antes de
qualquer uso real; com o resultado, subir de plano, mover e-mail e correção para fila e pôr um
cache de borda na lista pública de vagas.

## 7. Linguagens suportadas no sandbox

**Situação**: seis linguagens: Python, JavaScript, TypeScript, Java, C++ e Go
(`CODE_LANGUAGES` em `src/lib/codeTest.ts`, ids do Judge0 em `src/server/sandbox/index.ts`). O
modo `local`, só para desenvolvimento, roda apenas Python, JavaScript e TypeScript, sem
isolamento. Os desafios leem entrada padrão e comparam a saída padrão; não há teste de
múltiplos arquivos, banco de dados ou front-end.

**Evolução**: incluir C#, PHP e Kotlin (o Judge0 já suporta; basta acrescentar os ids e as
chaves) e, para vagas de front-end, um tipo de desafio com testes no navegador, o que exige
outro executor.

## 8. Acessibilidade não auditada com leitor de tela

**Situação**: as telas usam componentes com rótulos e estados ARIA (`src/components/ui/*`), foco
visível e toda a suíte E2E roda em 360 px e 1280 px. Não houve auditoria com leitor de tela
(NVDA, VoiceOver) nem Lighthouse registrado (CT-RNF04 não executado; não há `@axe-core/playwright` no projeto). O PR #33 corrigiu campo sem rótulo e alvos de toque de 24 px. O editor do teste de código
é o ponto mais arriscado para quem navega só por teclado ou leitor.

**Evolução**: rodar `@axe-core/playwright` nos E2E existentes (falha o CI em violação WCAG A),
registrar um Lighthouse da home e das telas principais, e fazer um roteiro manual com NVDA no
fluxo cadastro → candidatura → teste de código.

## 9. Outras limitações registradas

| Limitação | Evolução |
|---|---|
| Sessão JWT não é revogada individualmente (D10) | Lista de usuários bloqueados lida no callback `jwt` |
| Disponibilidade não é medida em porcentagem; o smoke roda a cada 6 h (`smoke-producao.yml`) | Monitor de uptime externo no horário comercial (CT-RNF02) |
| A meta de −50% é comparada a uma referência de mercado (45 dias), não ao tempo real da 3aq, e o estudo de esforço da equipe não tem medições (`docs/entregas/linha-de-base.md`) | Fazer o estudo de esforço (FR-1008) e, com a 3aq, trocar a referência pelo histórico da empresa em `HIRING_BASELINE_DAYS` |
| Candidato não pode desistir nem pedir revisão humana (o status `WITHDRAWN` existe, sem ação que leve a ele) | Spec 011 |
| Dados ficam guardados sem prazo; linhas vencidas de `PasswordResetToken` e `RateLimit` também se acumulam | Spec 012 |
| O export LGPD (`exportMyData`) não inclui fichas de entrevista nem notas automáticas | Spec 009, FR-909 |
| Preview da Vercel e produção compartilham o banco; arquivar vaga e migrations novas só aparecem após o merge | Seção 5 |
| "Convidar para nova vaga" não envia convite | Envio pelo mesmo mailer, com modelo na biblioteca |
| Vaga arquivada some do painel e da visão geral, sem relatório próprio | Aba "Arquivadas" com os mesmos indicadores |
