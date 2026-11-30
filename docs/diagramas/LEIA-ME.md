# Diagramas — o que vai para a ERS

Revisão de 24/10/2026 e nova revisão de 20/11/2026 (Sprint 3): os diagramas foram conferidos contra
o código (`prisma/schema.prisma`, `src/server` e as rotas em `src/app`). Veja "O que mudou em 20/11".

## Organização atual (30/11)

Cada diagrama tem uma pasta `NN_Nome_PNG/` com **um PNG por página** (`..._p01_Titulo.png`), no tamanho
que cabe legível numa folha da ERS. As versões anteriores foram para `_backup/` (ver abaixo).

| Pasta | Diagrama | Páginas |
|---|---|---|
| `01_DER_PNG` | Entidade-relacionamento (§5.4 da ERS) | 6 |
| `02_Classes_PNG` | Classes (§5.2) | 6 |
| `03_Casos_de_Uso_1_Candidato_PNG` | Casos de uso do candidato (§5.1) | 4 |
| `04_Casos_de_Uso_2_Recrutamento_PNG` | Casos de uso do recrutamento (§5.1) | 3 |
| `05_Sequencia_1_Criar_Vaga_PNG` | Sequência: criar vaga e pipeline (RF04, §5.3.1) | 2 |
| `06_Sequencia_2a_Perfil_Curriculo_GitHub_PNG` | Sequência: perfil, currículo e GitHub (RF02) | 2 |
| `07_Sequencia_2b_Candidatura_Triagem_PNG` | Sequência: candidatura e triagem (RF03, RN001, §5.3.2) | 1 |
| `08_Sequencia_3_Autenticacao_PNG` | Sequência: autenticação (RF01), fora da ERS | 4 |
| `09_Sequencia_4_Teste_Codigo_PNG` | Sequência: teste de código e correção (RF05, RF06, §5.3.3) | 3 |
| `10_Atividade_1_Candidatura_PNG` | Atividade: candidatura (§5.5.1) | 2 |
| `11_Atividade_2_Correcao_PNG` | Atividade: teste e correção (§5.5.2) | 3 |
| `12_Sequencia_5_Decisao_Recrutador_PNG` | Sequência: análise, ficha de entrevista e decisão | 3 |
| `13_Sequencia_6_Senha_PNG` | Sequência: recuperar, redefinir e trocar a senha | 3 |
| `14_Sequencia_7_LGPD_PNG` | Sequência: baixar os dados e excluir a conta | 2 |
| `15_Estados_PNG` | Estados: vaga, candidatura, submissão do teste e conta externa | 5 |
| `16_Arquitetura_PNG` | Arquitetura: requisições em produção, entrega e operação | 2 |

O cartão S1·9 do Trello pede sequências de processos ligados ao valor da solução, não de
login/cadastro; por isso a Sequência 3 ficou fora da ERS.

## Fontes editáveis

O diretório só guarda os PNGs. As fontes (Mermaid `*_mermaid.txt`, `.puml` e `.drawio`) estão em
`_backup/sprint 2/` e `_backup/sprint 1/` e servem de ponto de partida, mas **podem estar mais antigas que os
PNGs novos**: confira contra o PNG antes de editar.

## Como editar e gerar de novo

- **Mermaid (`.txt`)**: colar em `draw.io → Arrange → Insert → Advanced → Mermaid`, ou gerar o
  PNG com `npx @mermaid-js/mermaid-cli -i arquivo.txt -o arquivo.png -s 2 -b white`.
- **`.puml` (histórico)**: `java -jar plantuml.jar -charset UTF-8 arquivo.puml`.

## O que mudou em 30/11 (spec 010)

| Diagrama | Correção |
|---|---|
| Casos de uso 2 (recrutamento) | "Acompanhar Indicadores de Velocidade" (painel e visão geral: tempo até a proposta e candidatos parados) e "Receber Resumo Diário por E-mail" (cron diário, só para quem tem candidato parado esperando o RH). PNG regenerado. A spec 010 não tem migration: DER e classes não mudam. |

## O que mudou em 20/11 (Sprint 3)

| Diagrama | Correção |
|---|---|
| DER | De 19 para 25 tabelas, conferido com o schema. Entram `InterviewEvaluation` (ficha do RH), `EmailTemplate`, `PasswordResetToken`, `RateLimit`, `Session` e `VerificationToken` (as duas últimas sem uso, a sessão é JWT). Colunas novas: `User.image` e `passwordChangedAt`, `ExternalAccount.verifiedAt`, `Application.rejectionReason` e `rejectionFeedback` (cifrado), reunião no histórico de etapas, e-mails por etapa e por vaga, `gradingStartedAt`. |
| Classes | Entram `InterviewEvaluation`, `EmailTemplate`, `StageEmailMode`, os serviços `NotificadorEmail` e `Mailer`, `Job.close()`, a recuperação de senha em `User` e os campos novos acima. |
| Casos de uso | Candidato: recuperar e alterar senha, executar testes visíveis, receber e-mails. O "Enviar Feedback" saiu: o e-mail (RN005) existe, mas é da candidatura e das decisões, não da correção. Login via OAuth cita GitHub e LinkedIn. Recrutamento: encerrar vaga, visão geral das vagas, catálogo de desafios, modelos de e-mail, ficha de entrevista, marcar reunião, decisão em lote e envio de e-mails. A nota de "convite" agora diz que é só um atalho. |
| Sequência 1 | E-mail por etapa (modelo padrão, da biblioteca, próprio ou nenhum) e o encerramento manual da vaga, com o e-mail "vaga encerrada". |
| Sequência 2 | E-mail "candidatura recebida" depois de gravar e coleta do GitHub quando a 1ª etapa é a análise de GitHub. |
| Sequência 3 | Login com LinkedIn, limite de tentativas (`RateLimit`), e-mail verificado obrigatório, foto do provedor e o fluxo "esqueci minha senha". |
| Sequência 4 | O e-mail do teste liberado ao avançar, a volta da submissão em erro para a fila depois de 5 min e a leitura do relatório pelo recrutador. |
| Atividade 1 e 2 | E-mail "candidatura recebida" e e-mail do teste liberado; submissão em erro volta para a fila. |

Conferido e sem mudança: a Sequência 3 já cobria o cadastro e o login com e-mail e senha; a
tentativa única, o limite de 20 execuções, os casos ocultos e o prazo contado pelo servidor
continuam como no código.

## O que foi corrigido em 24/10

| Diagrama | Correção |
|---|---|
| DER | Refeito do `schema.prisma`: 19 tabelas (antes 8). Entram JobMatch, Evaluation, Challenge, CodeDraft, CodeSubmission, perfil profissional (spec 007), contas externas e GitHub. Sai a tabela Recrutador, que não existe (o papel é um campo de User). Campos cifrados marcados. |
| Classes | Refeito: mesmas entidades do DER, enumerações principais e os serviços reais (motor de triagem, corretor e a interface Sandbox com Judge0). Sai a interface MotorIA com `enviarFeedbackEmail`, que não existe. |
| Casos de uso | Removido Recrutador → Realizar Cadastro (o cadastro só cria candidatos). O `<<include>>` de Candidatar-se agora liga de fato a "Ler e Triar Currículos". Novos: Acompanhar Candidaturas, Exportar Meus Dados e Excluir Conta (LGPD). |
| Sequência 1 | Rascunho fica no servidor (não em armazenamento local); etapas não têm "participantes"; publicação valida tecnologias, requisitos, etapas e desafio; vaga publicada fica travada. |
| Sequência 2 | Sem "Provedor SSO" na coleta (o GitHub é lido pela API pública), sem foto (não existe), vagas não são ordenadas por compatibilidade e o score é calculado antes de gravar a candidatura. |
| Sequência 3 | Faltava o login com GitHub (RF01-A1). |
| Sequência 4 | Faltavam sandbox indisponível no "Testar" e a falha persistente da correção. |
| Atividade 1 | O score agora é calculado e gravado junto com a candidatura (não "Sprint 2 / NOT_CALCULATED"). |
| Atividade 2 | A correção não avança a etapa (é decisão do recrutador), não há notificação nem e-mail, e estouro de tempo conta como caso reprovado em vez de "violação de segurança". |

## Divergências com a ERS

Nenhuma aberta. As duas que existiam (RF06 passo 5 / RN005 e RF04-A2) foram corrigidas na ERS v2.0.

## `_backup/`

- `sprint 1/`: diagramas em draw.io da Sprint 1, **desatualizados, não usar**.
- `sprint 2/`: PNGs e fontes (Mermaid, PlantUML, draw.io) da versão de 20/11 e 30/11, anteriores à
  reorganização em páginas. O histórico completo também está no git.
