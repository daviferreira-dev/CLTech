# Diagramas — o que vai para a ERS

Revisão de 24/10/2026 e nova revisão de 20/11/2026 (Sprint 3): os diagramas foram conferidos contra
o código (`prisma/schema.prisma`, `src/server` e as rotas em `src/app`). Veja "O que mudou em 20/11".

**Estado dos PNGs (20/11):** todos os PNGs foram regenerados. Os casos de uso e as atividades
(que eram PlantUML) foram convertidos para Mermaid (`flowchart`): casos de uso com atores e elipses,
atividades com as raias como `subgraph`. Os PNGs mantêm o mesmo nome. Os `.puml` ficam como fonte
histórica da versão de 24/10 e **não** são mais a fonte: edite os `*_mermaid.txt`. O
`Diagrama_Casos_de_Uso.drawio` é da Sprint 1 e não foi atualizado.

## Prontos (já colados na ERS v2.0)

| Seção da ERS | PNG | Fonte (para editar) |
|---|---|---|
| §5.1 Casos de uso (2 partes) | `Casos_de_Uso_1_Candidato.png`, `Casos_de_Uso_2_Recrutamento.png` | `Casos_de_Uso_*_mermaid.txt` (antes: `.puml`; `.drawio` da Sprint 1, desatualizado) |
| §5.2 Classes | `Diagrama_Classes.png` | `Classes_mermaid.txt` |
| §5.3.1 Sequência — Criar vaga e pipeline (RF04) | `Sequencia_1_Criar_Vaga.png` | `Sequencia_1_texto_mermaid.txt` |
| §5.3.2 Sequência — Perfil, candidatura e triagem (RF02, RF03, RN001) | `Sequencia_2_Candidatura_Triagem.png` | `Sequencia_2_texto_mermaid.txt` |
| §5.3.3 Sequência — Teste de código e correção (RF05, RF06) | `Sequencia_4_Teste_Codigo.png` | `Sequencia_4_Teste_Codigo_mermaid.txt` |
| §5.4 DER | `Diagrama_DER.png` | `DER_mermaid.txt` |
| §5.5.1 Atividade — Candidatura | `Atividade_1_Candidatura.png` | `Atividade_1_Candidatura_mermaid.txt` |
| §5.5.2 Atividade — Teste e correção | `Atividade_2_Correcao.png` | `Atividade_2_Correcao_mermaid.txt` |
| (fora da ERS) Sequência — Autenticação (RF01) | `Sequencia_3_Autenticacao.png` | `Sequencia_3_Autenticacao_mermaid.txt` |

O cartão S1·9 do Trello pede sequências de processos ligados ao valor da solução, não de
login/cadastro; por isso a Sequência 3 ficou fora da ERS.

O casos de uso é apresentado em duas partes porque inteiro não cabe legível numa página. Ao
mudar um caso de uso, mudar o `*_mermaid.txt` correspondente (o `.drawio` ficou na Sprint 1).

## Como editar e gerar de novo

- **Mermaid (`.txt`)**: colar em `draw.io → Arrange → Insert → Advanced → Mermaid`, ou gerar o
  PNG com `npx @mermaid-js/mermaid-cli -i arquivo.txt -o arquivo.png -s 2 -b white`. Em 20/11 foi
  feito localmente com o pacote do npm e o Chrome instalado
  (`-p puppeteer.json` com `executablePath` apontando para o Chrome).
- **`.puml` (histórico)**: só se quiser reabrir a versão antiga: `java -jar plantuml.jar -charset UTF-8 arquivo.puml`.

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

Versões antigas, **desatualizadas — não usar**. O histórico completo também está no git.
