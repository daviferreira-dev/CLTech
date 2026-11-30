# Divisão da próxima rodada — "avaliação justa e rápida"

**Data**: 2026-11-07 · **Base**: proposta da demanda da 3aq (`docs/entregas/PROPOSTA_INICIAL_DEMANDA.pdf`)
e o levantamento de funcionalidades de 07/11.

## Quem faz o quê

| Spec | Responsável | Dor da 3aq que resolve | Migration |
|---|---|---|---|
| [`009-avaliacao-rh`](009-avaliacao-rh/spec.md) | **Davi** | "Cada avaliador tem uma opinião": ficha padrão de entrevista, motivo de reprovação com retorno ao candidato, ações em lote | **Sim** |
| [`010-velocidade-indicadores`](010-velocidade-indicadores/spec.md) | **Cassiano** | "Reduzir em 50% o tempo do anúncio à proposta": medir a meta, candidatos parados, resumo diário ao RH | Não |
| [`011-candidato-transparencia`](011-candidato-transparencia/spec.md) | **Guilherme** | "Feedback ao candidato" e "cuidado com viés": desistir, avisos no sistema, revisão humana (LGPD art. 20) | **Sim** |

## Combinados

1. **Uma branch por spec**, com o nome da spec (`009-avaliacao-rh` etc.), sempre a partir do `main` atualizado.
2. **Ordem de merge no `main`**: 010 (Cassiano) → 009 (Davi) → 011 (Guilherme).
   A 010 não tem migration e não depende de ninguém. A 011 lê dois campos que a 009 cria.
3. **Migrations**: cada um cria só a sua e nunca edita a de outra pessoa. Antes de abrir o PR,
   atualizar a branch com o `main`; se o `schema.prisma` mudou nesse meio-tempo, apagar a
   própria migration (ainda não aplicada em lugar nenhum além do seu banco local) e gerar de novo.
4. **Migrations em produção rodam sozinhas**: o build de produção da Vercel roda `scripts/migrate-production.mjs`,
   então quem faz o merge não aplica nada à mão.
   - Migration que falha para o build e o deploy anterior continua no ar; por isso toda migration
     precisa rodar limpa num banco local de teste antes do merge.
   - Toda tabela nova liga o RLS na própria migration: `ALTER TABLE "Nome" ENABLE ROW LEVEL SECURITY;`
     (como em `20261107085410_avaliacao_rh`).
   - O preview usa o mesmo banco de produção e não roda o script, então não dá para testar migration nova no preview.
5. **Arquivos compartilhados** — mexer só no trecho combinado:

   | Arquivo | 009 (Davi) | 010 (Cassiano) | 011 (Guilherme) |
   |---|---|---|---|
   | `prisma/schema.prisma` | `InterviewEvaluation`, `RejectionReason`, 2 colunas em `Application` | — | `Notification`, `ReviewRequest` |
   | `src/server/email/notify.ts` | parâmetros do `notifyApplicationClosed` | — | uma chamada de `createNotification` por função |
   | `ApplicationDetailView.tsx` | uma linha que inclui `InterviewEvaluationCard` + diálogo de reprovar | — | uma linha que inclui `ReviewRequestCard` |
   | `Dashboard.tsx` | — | card da meta e lista de parados | — |
   | `src/server/candidates/privacy.ts` (export LGPD) | fichas, motivo e notas automáticas | — | pedidos de revisão |
   | `specs/004-…/spec.md` (FR-108) | exceção do "retorno ao candidato" | — | exceção da lista "encontramos / não encontramos" |

6. **Contrato entre 009 e 011**: `Application.rejectionReason` e `Application.rejectionFeedback`.
   Davi não renomeia depois do merge; Guilherme só lê.
7. **Banco local de cada um**: um banco só seu (ex.: `cltech_009` / `cltech_009_test`) no
   `cltech-postgres`. Nunca apontar o `.env` para o banco de produção.
8. **Pronto para PR** = `pnpm lint`, `pnpm exec tsc --noEmit`, unitários, integração e
   Playwright passando (Playwright com `E2E_BASE_URL` se não for a porta 3000).

## Decisões tomadas (07/11)

| Decisão | O que ficou | Falta |
|---|---|---|
| **009 FR-909**: fichas no export LGPD | Entram: notas, recomendação e comentário, com o avaliador anonimizado ("Avaliador 1"). As notas automáticas, que hoje faltam no export, entram junto. A ficha avisa o entrevistador. | Confirmar com o orientador |
| **011 D6**: o candidato vê o que foi encontrado | Só a lista "Encontramos no seu perfil / Não encontramos" das tecnologias exigidas, depois da triagem. Nunca nota, ranking nem GitHub. Emenda de uma frase no Princípio I e no FR-108. | Confirmar com o orientador **antes** de mexer na constituição |
| **010 D2**: linha de base dos 50% | Sem contato com a 3aq. Duas evidências em `docs/entregas/linha-de-base.md`: **referência de mercado com fonte** (Ford/Datafolha 2026: metade das empresas leva 1 a 2 meses para preencher vaga de tecnologia) e **estudo de esforço da equipe** (20 currículos e 5 testes avaliados à mão × pelo CLTech, cronometrados). O card fala em "abaixo da referência", nunca em "meta da 3aq atingida". | Cassiano roda o estudo de esforço com mais uma pessoa da equipe |

As questões de LGPD são leitura técnica da equipe, não parecer jurídico.

## Situação em 30/11/2026

| Spec | Situação no `main` |
|---|---|
| 009 (Davi) | Entregue no PR #19, **exceto FR-909** (fichas e notas automáticas no export LGPD, ainda não incluídas) |
| 010 (Cassiano) | Entregue no PR #31, **exceto o estudo de esforço** (FR-1008, sem medições) |
| 011 (Guilherme) | **Não iniciada**: sem `Notification`, `ReviewRequest` nem ação de desistir; a D6 espera o orientador |
