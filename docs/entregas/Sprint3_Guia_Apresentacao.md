# Guia de apresentação — CLTech na Mostra de Projetos (07 a 11/12/2026)

> **Atualização de 30/11/2026.** A apresentação final é a **"CLTech Mostra SENAI"** no Canva, com 10
> slides. Cada slide tem nas notas a fala e o tempo, e o slide 10 traz o roteiro da demonstração e um QR
> code do site. O roteiro abaixo, de 13 slides, foi a base dela e continua valendo para a demonstração
> (seção 3) e para as perguntas (seção 4). Os números de testes que valem são os do CI final da `main`:
> **443 testes de lógica e banco e 124 de navegação** (seção 1 de **[Testes]**).

**Para quem é**: o integrante que vai montar os slides e apresentar, mesmo sem ter acompanhado o
desenvolvimento. **Público**: visitantes que não conhecem a 3aq, o curso nem as tecnologias.
**Escrito em**: 23/11/2026, com base na `main` depois do PR #30 e nos documentos da Sprint 3.

Fontes dos números (não use número que não esteja nelas):

| Abreviação | Arquivo |
|---|---|
| **[Testes]** | `docs/entregas/Sprint3_Relatorio_Testes.md` (execução de 20/11/2026) |
| **[Banco]** | `docs/entregas/Sprint3_Banco_de_Dados.md` |
| **[Backlog]** | `docs/entregas/Sprint3_Backlog_Final.md` |
| **[Limites]** | `docs/entregas/Sprint3_Limitacoes_e_Evolucao.md` |
| **[Demanda]** | `docs/entregas/PROPOSTA_INICIAL_DEMANDA.pdf` |

Imagens: diagramas em `docs/diagramas/*.png`; capturas de tela em
`docs/entregas/evidencias-sprint3/telas/` (cada tela em `-1280.png`, computador, e `-360.png`, celular).

---

## 1. Mensagem central e tempo

> **O CLTech faz a parte repetitiva da seleção (ler currículo e corrigir teste de código) do mesmo
> jeito para todos os candidatos, e deixa a decisão com uma pessoa.**

> **Limite da avaliação da Sprint 3: 10 minutos no total** (rubrica `Rubrica_Sprint3_PI_II.docx`). Na
> versão do Canva, são cerca de **6 minutos de slides e 3 a 4 de demonstração** (seção 3.0). Os números
> abaixo são do roteiro original de 13 slides.

- **Fala**: 8 a 10 minutos (13 slides, menos de 1 minuto cada).
- **Demonstração**: 3 a 5 minutos (seção 3).
- **Perguntas**: o resto do tempo (seção 4).

Se o tempo apertar, corte nesta ordem: slide 8 (arquitetura), slide 10 (números), slide 9 (LGPD).
Nunca corte o slide 7 (a nota não decide) nem o 11 (limitações).

---

## 2. Roteiro slide a slide

### Slide 1 — Capa
- **Frase-chave**: "CLTech: seleção técnica mais rápida e mais justa."
- **Mostrar**: nome e símbolo do CLTech (`public/brand/cltech-mark.png`), "Projeto Integrador
  Interdisciplinar II — ADS, UNISENAI, 2º semestre de 2026", demanda da 3aq Tecnologia, endereço
  `cltech-3aq.vercel.app`.
- **Fala**: "Somos seis alunos de Análise e Desenvolvimento de Sistemas. Uma empresa de tecnologia, a
  3aq, nos trouxe um problema real de contratação, e o CLTech é a nossa resposta."

### Slide 2 — O problema da 3aq
- **Frase-chave**: "Contratar programador era lento, manual e cada avaliador julgava de um jeito."
- **Mostrar**: três ícones simples ou três linhas de texto: currículos lidos um por um; programadores
  experientes parando o trabalho para corrigir testes; dados espalhados em e-mails e pastas.
- **Fala**: "Na 3aq, cada currículo era lido à mão, e quem corrigia os testes de programação eram os
  programadores mais experientes, que deixavam o próprio trabalho de lado. Cada avaliador tinha uma
  opinião, e as informações ficavam espalhadas em e-mails. O candidato, muitas vezes, nem tinha
  resposta."

### Slide 3 — Objetivo
- **Frase-chave**: "Automatizar a triagem e a correção, sem tirar a decisão das pessoas."
- **Mostrar**: a meta da demanda: reduzir em pelo menos 50% o tempo entre o anúncio da vaga e a
  proposta **[Demanda]**. Ao lado: "o painel mede esse tempo e compara com uma referência de mercado de 45
  dias" (`docs/entregas/linha-de-base.md`, PR #31 **[Backlog]**).
- **Fala**: "O objetivo é fazer em minutos o que levava dias: ler o currículo, comparar com a vaga e
  corrigir o teste. A 3aq pediu para cortar pelo menos metade do tempo de contratação. O painel do
  recrutador mede esse tempo, do anúncio da vaga até a proposta. Sendo honestos: não temos o tempo real
  da 3aq, então comparamos com uma pesquisa de mercado, em que metade das empresas leva de um a dois
  meses."

### Slide 4 — Como funciona (o fluxo)
- **Frase-chave**: "Inscrição → análise do currículo e do perfil → teste de código corrigido
  sozinho → relatório ao RH → decisão humana."
- **Mostrar**: `docs/diagramas/Atividade_1_Candidatura.png` (candidatura) ou, mais simples, uma faixa
  com as cinco etapas desenhada no próprio slide. Para quem quiser detalhe:
  `Atividade_2_Correcao.png`.
- **Fala**: "O candidato se inscreve na vaga. Na hora, o sistema lê o currículo e o GitHub, que é onde
  programadores guardam seus projetos, e calcula quanto o perfil combina com a vaga. Se a vaga tiver
  teste de programação, o candidato resolve no próprio site e o sistema corrige sozinho. Tudo vira um
  relatório para o RH, e quem decide é uma pessoa."

### Slide 5 — O que muda para o candidato
- **Frase-chave**: "Tudo pelo navegador, com retorno a cada etapa."
- **Mostrar**: `telas/vagas-360.png` e `telas/vaga-detalhe-360.png` (celular) e
  `telas/minhas-candidaturas-1280.png`.
- **Fala**: "O candidato vê as vagas sem precisar de cadastro, entra com e-mail ou com a conta do GitHub
  ou do LinkedIn, envia o currículo e o sistema já preenche o perfil. Ele vê quanto combina com cada
  vaga, acompanha em que etapa está e recebe e-mail quando avança, é aprovado ou reprovado. Se for
  reprovado, recebe o retorno que o recrutador escreveu. Funciona no celular."

### Slide 6 — O que muda para o recrutador
- **Frase-chave**: "Um painel único, com todos os candidatos já analisados."
- **Mostrar**: `telas/painel-recrutador-1280.png`, `telas/vagas-recrutador-1280.png` e
  `telas/busca-candidatos-1280.png`.
- **Fala**: "O recrutador monta a vaga escolhendo as etapas, como análise de currículo, teste de código e
  entrevistas. No painel ele vê quantos candidatos há em cada etapa, onde o processo está travando, quanto
  tempo a vaga leva até a proposta e quem está parado há mais de uma semana; todo dia às 8h recebe esse
  resumo por e-mail.
  Na entrevista, preenche uma ficha com os mesmos critérios para todos. Pode buscar qualquer pessoa
  que já se candidatou e ver o histórico, em vez de procurar em e-mails."

### Slide 7 — Como sai a nota (e quem decide)
- **Frase-chave**: "A nota informa; quem decide é uma pessoa."
- **Mostrar**: duas caixas. "Compatibilidade: tecnologias da vaga encontradas no currículo (60% do peso)
  e no GitHub (40%)" (`src/server/matching/score.ts`). "Teste de código: porcentagem de casos de teste
  que passaram, inclusive casos escondidos do candidato" (`src/server/code-test/grading.ts`). Embaixo:
  "Ninguém pode alterar a nota depois de gerada" e "O sistema nunca avança nem reprova sozinho".
- **Fala**: "A nota não é um chute de inteligência artificial. É uma conta que dá para conferir: quais
  tecnologias que a vaga pede aparecem no currículo e no GitHub, e quantos testes o código passou.
  Todo candidato é medido pela mesma régua. Depois que a nota sai, ninguém consegue mudá-la, nem o
  recrutador, nem quem mexe direto no banco. E o sistema não decide: ele organiza, e uma pessoa
  aprova ou reprova, com motivo registrado."

### Slide 8 — Arquitetura
- **Frase-chave**: "Um site na nuvem, com um banco protegido e dois serviços externos."
- **Mostrar**: redesenhar em caixas o diagrama da seção "Arquitetura" do `README.md`: navegador →
  site (Next.js, React) → regras do sistema → banco PostgreSQL (Supabase) e arquivos de currículo
  cifrados; e, ao lado, Judge0 (roda o código), e-mail (SMTP) e API do GitHub. Hospedagem: Vercel.
  Opcional para quem perguntar: `docs/diagramas/02_Classes_PNG/` e `docs/diagramas/01_DER_PNG/`
  (25 tabelas **[Banco]**).
- **Fala**: "É um site em React e Node.js, hospedado na nuvem. Os dados ficam num banco PostgreSQL. Dois
  serviços de fora ajudam: o Judge0, que roda o código do candidato num ambiente isolado, e o servidor
  de e-mail. A análise do GitHub usa a API oficial do GitHub."

### Slide 9 — LGPD e segurança
- **Frase-chave**: "Dados pessoais cifrados, acesso só para quem precisa e o candidato no controle."
- **Mostrar**: `telas/privacidade-1280.png` e quatro pontos curtos: telefone, currículo e código do
  candidato cifrados (AES-256); só recrutador e administrador veem dados do candidato; o candidato
  baixa seus dados e exclui a conta pelo perfil; senha guardada só como hash, com limite de tentativas.
- **Fala**: "Seguimos a Lei Geral de Proteção de Dados. O que é sensível fica embaralhado no banco: se
  alguém roubasse uma cópia, não conseguiria ler o telefone nem o currículo. Só o RH vê os dados, e o
  próprio candidato pode baixar tudo o que temos sobre ele ou apagar a conta com um clique."

### Slide 10 — Qualidade em números
- **Frase-chave**: "Testado automaticamente a cada alteração."
- **Mostrar** (todos de **[Testes]**, seção 1):
  - 443 testes automáticos de lógica e banco, todos passando no CI final da `main`;
  - 124 testes que simulam uma pessoa usando o site (cada cenário no computador e no celular), todos passando;
  - 80% da lógica do servidor coberta por testes (80,2%);
  - telas carregando em até 0,24 s no teste local e até 0,3 s em produção (seção 5.1);
  - de 137 testes na Sprint 2 para 443 na Sprint 3.
  E de **[Backlog]**: 31 pull requests (pacotes de alteração revisados) integrados.
- **Fala**: "Toda alteração passa por uma bateria de testes antes de ir para o ar. São 443 testes de
  lógica e 124 que abrem o site e clicam como um usuário faria, no tamanho de computador e de celular.
  Se algum falha, a alteração não entra."

### Slide 11 — Limitações (com honestidade)
- **Frase-chave**: "O que ainda falta, e como resolveríamos."
- **Mostrar** (de **[Limites]**), uma linha cada:
  - o teste de código roda num serviço gratuito de terceiros (Judge0 público), sem garantia de
    disponibilidade; o código do candidato sai do nosso servidor (o aviso de privacidade informa);
  - a análise foi feita em TypeScript, não em Python como pedia a demanda;
  - e-mail sem domínio próprio pode cair no spam;
  - planos gratuitos: backup semanal, sem restauração a qualquer ponto no tempo;
  - sem teste de carga, sem teste com leitor de tela, sem teste com usuários reais **[Testes]**, seção 11.
- **Fala**: "Preferimos mostrar o que ainda não está pronto. Cada item tem uma proposta de evolução no
  nosso documento de limitações, e a maioria se resolve trocando o plano gratuito por um pago, que
  já está orçado."

### Slide 12 — Demonstração
- **Frase-chave**: "Vamos ver funcionando."
- **Mostrar**: o site ao vivo (seção 3). Se a internet falhar, a gravação de tela ou as capturas.
- **Fala**: "Agora vou mostrar o caminho de um candidato e depois o do recrutador."

### Slide 13 — Equipe
- **Frase-chave**: "Equipe CLTech."
- **Mostrar**: Cassiano Soares, Davi Ferreira, Guilherme Gonçalves, João Vitor Charleaux, Pedro
  Henrique Dias Brito, Vinícius Rodrigues; orientador Prof. Wesley Fioreze; link do repositório
  `github.com/daviferreira-dev/CLTech` e do site.
- **Fala**: "Obrigado. O código e toda a documentação estão abertos no GitHub. Ficamos à disposição para
  perguntas."

---

## 3. Roteiro da demonstração (3 a 5 minutos)

### 3.0 Versão curta para a banca (3 min 30 s)

O critério 1 da rubrica (peso 2,0) pede o fluxo principal **e** os fluxos alternativos e de exceção, sem
travar e com dados consistentes. Use o ambiente local com o seed, num banco limpo (veja "Onde fazer").
Deixe duas janelas abertas antes de começar: uma normal com o candidato e uma anônima com o recrutador.

**Candidato** (`candidato.demo@example.com`, 1 min 30 s)

1. Em `/vagas`, digitar uma tecnologia na busca e abrir "Engenheiro(a) de Software Sênior".
2. Mostrar o percentual de compatibilidade e as tecnologias encontradas e ausentes.
3. Candidatar-se e abrir "Minhas candidaturas": a etapa atual aparece na trilha.
4. **Exceção:** voltar à vaga e tentar de novo. O sistema não deixa se inscrever duas vezes e mostra o status (RF03-A2, RN007).
5. **Exceção:** no perfil, enviar `tests/e2e/fixtures/cv-invalido.txt` como currículo. Aparece a mensagem de erro e nada é salvo (RF02-A3).

**Recrutador** (`recrutador@3aq.dev`, 2 min)

1. `/recrutamento`: gargalo, "Do anúncio à proposta" contra os 45 dias e candidatos parados. Avise que são dados de demonstração.
2. Abrir a candidatura da Carla (Frontend React Pleno): relatório do teste de código caso a caso. A nota não pode ser editada (RN003).
3. **Exceção:** reprovar um candidato em andamento sem escolher o motivo. O sistema bloqueia e pede o motivo; com o motivo, a reprovação é registrada (spec 009).
4. **Exceção:** abrir a vaga em rascunho "Analista de QA Pleno", apagar as tecnologias e tentar publicar. O sistema bloqueia e destaca o campo (RF04-A1, RN002).

Se sobrar tempo, mostre o e-mail "candidatura recebida" no Mailpit (`http://localhost:8025`). Se faltar
tempo, corte o passo 2 do candidato.

As seções abaixo têm o roteiro longo, para a Mostra aberta ao público.

### Onde fazer

| Opção | Quando usar | Preparação |
|---|---|---|
| **Local (recomendada)** | Notebook da equipe, sem depender da internet para os dados | Seguir `docs/manual-execucao.md`; banco com `pnpm exec prisma migrate deploy` e `pnpm db:seed`. As contas e a senha de demonstração estão em **[Banco]**, seção 8 (não repetir a senha em slide). Para ver os e-mails chegando, rodar o Mailpit (README, seção de e-mail) e abrir `http://localhost:8025` |
| **Produção** (`https://cltech-3aq.vercel.app`) | Se o notebook não rodar o projeto | **As contas de demonstração da produção foram neutralizadas.** Antes da Mostra, alguém da equipe precisa criar pela própria tela um recrutador, uma vaga publicada e um candidato com dados fictícios (e-mail de teste, currículo inventado). Nunca use o seed em produção **[Banco]**, seção 8. O teste de código depende do Judge0 público estar no ar |

### Passo a passo — candidato (2 min)

Conta: `candidato.demo@example.com` (local), que não tem candidatura ativa **[Banco]**.

1. Abrir `/vagas` sem estar logado: "qualquer pessoa vê as vagas". Filtrar por modalidade ou digitar
   uma tecnologia na busca.
2. Abrir "Engenheiro(a) de Software Sênior" (vaga do seed sem candidaturas) e clicar em candidatar-se;
   o site pede login e depois volta para a mesma vaga.
3. Entrar com a conta do candidato demo. Mostrar o percentual de compatibilidade e a lista de
   tecnologias encontradas e ausentes.
4. Confirmar a candidatura e abrir "Minhas candidaturas": a etapa atual aparece na trilha.
5. (Se houver Mailpit) mostrar o e-mail "candidatura recebida".
6. Opcional: sair e entrar como `carla.menezes@example.com` para mostrar um teste de código já
   corrigido (nota 100), ou `diego.rocha@example.com` para mostrar o editor com rascunho salvo
   **[Banco]**, seção 7.

### Passo a passo — recrutador (2 a 3 min)

Conta: `recrutador@3aq.dev` (local).

1. Abrir `/recrutamento`: contagem de candidatos por etapa, a etapa gargalo, o card da meta (tempo do
   anúncio à proposta contra a referência) e a lista de candidatos parados, com quem espera o RH e quem
   espera o candidato. Mudar o período de publicação e mostrar o card recalculando. Para o card mostrar
   o percentual, o `.env` local precisa de `HIRING_BASELINE_DAYS="45"` (sem ele, aparece "Sem
   referência configurada"). A lista de parados depende de o seed ter candidatos há mais de 7 dias na
   mesma etapa; conferir antes.
2. Abrir a vaga "Desenvolvedor(a) Frontend React Pleno" e a candidatura da Carla: relatório com a
   compatibilidade, o GitHub e o resultado do teste caso a caso. Mostrar que não há como editar a nota.
3. Abrir a candidatura do Bruno (Backend Júnior, entrevista técnica): mostrar a ficha de entrevista
   com notas de 1 a 5.
4. Reprovar um candidato em andamento: o sistema exige o motivo e permite escrever o retorno ao
   candidato. (No local, mostrar o e-mail no Mailpit.)
5. Abrir `/recrutamento/candidatos` e buscar "Iara": histórico agrupado, candidatura aprovada.
6. Em "Visão geral das vagas", abrir o tempo médio por etapa de uma vaga.
7. Se sobrar tempo: o construtor de vagas com a vaga em rascunho "Analista de QA Pleno".
8. Opcional, só no local: disparar o resumo diário com `CRON_SECRET` (rota
   `/api/internal/recruiter-digest`) e mostrar o e-mail no Mailpit.

### Plano B, sem internet ou se o site cair

- **Gravação de tela** de cerca de 3 minutos, seguindo o roteiro da seção 3.1, salva no notebook, num
  pendrive e na pasta de entrega do Drive. (Ainda não existe; alguém precisa gravar.)
- **Capturas** já prontas em `docs/entregas/evidencias-sprint3/telas/` (22 imagens: home, vagas,
  detalhe da vaga, entrar, cadastro, privacidade, perfil, minhas candidaturas, painel, vagas do
  recrutador, busca de candidatos). Faltam capturas do teste de código, do relatório do candidato e da
  ficha de entrevista: tirar junto com a gravação.
- Copiar tudo para o notebook, sem depender de nuvem.

### 3.1 Roteiro do vídeo de contingência (cerca de 3 minutos)

É o plano B da demonstração e um item da rubrica (critério 8: "vídeo de contingência do fluxo
principal gravado"). Grave em **produção** (`https://cltech-3aq.vercel.app`), com as contas de
demonstração criadas em 04/12/2026. Os e-mails estão no cartão 13 do Trello; as senhas ficam com o Davi.

| Papel | Conta | Estado em 04/12 |
|---|---|---|
| Candidata | Ana Demo (`fdavi07+cltech-candidato@gmail.com`) | Currículo fictício enviado; candidatura na "Desenvolvedor(a) Frontend React Pleno" com o teste "Soma de inteiros" já corrigido (2 de 2 casos de exemplo) |
| Recrutador | Recrutador Demo 3aq (`fdavi07+cltech-recrutador@gmail.com`) | Papel ADMIN |

**Antes de gravar:**
- Gravador: **Win + Alt + R** (Xbox Game Bar) ou OBS.
- Duas janelas: Chrome normal com a **Ana** e janela anônima com o **recrutador**, os dois já logados. No
  mesmo navegador, uma conta derruba a outra.
- Zoom do navegador em 125%, notificações e abas extras fechadas, tema claro.
- Arquivos à mão: `tests/e2e/fixtures/cv-valido.pdf` e `tests/e2e/fixtures/cv-invalido.txt`.
- A narração pode ser gravada junto ou depois. Sem narração, use legendas curtas.

| # | Tempo | Tela | O que fazer | Narração |
|---|---|---|---|---|
| 1 | 0:00–0:15 | Página inicial | Mostrar a home | "Este é o CLTech, portal de recrutamento técnico da 3aq. A máquina faz a triagem; quem decide é sempre o recrutador." |
| 2 | 0:15–0:40 | **Ana** → Vagas | Buscar "React" e mostrar os percentuais de compatibilidade | "O candidato vê as vagas com a compatibilidade calculada a partir do currículo e do GitHub." |
| 3 | 0:40–1:00 | **Ana** → "Engenheiro(a) de Software Sênior" | Mostrar os 33%, "Encontradas: Docker" e "Faltando: Python, FastAPI". **Não** clicar em Candidatar-se, para a vaga continuar livre para a Mostra | "A nota é explicável: mostra o que o candidato tem e o que falta." |
| 4 | 1:00–1:10 | **Ana** → "Frontend React Pleno" | Mostrar "Candidatura enviada" no lugar do botão | "Exceção: não é possível se candidatar duas vezes." |
| 5 | 1:10–1:25 | **Ana** → Meu perfil | Enviar `cv-invalido.txt` e mostrar "Envie um arquivo PDF ou DOCX válido" | "Exceção: o sistema recusa arquivos que não são currículo, conferindo o conteúdo real do arquivo." |
| 6 | 1:25–1:40 | **Ana** → Desafios | Abrir "Soma de inteiros", já corrigido e em modo só leitura | "O teste de código roda no navegador e é corrigido automaticamente pelo Judge0, num ambiente isolado." |
| 7 | 1:40–2:00 | **Recrutador** → Painel | Mostrar o gargalo do funil, os candidatos parados e o funil por vaga | "O recrutador acompanha todas as vagas: gargalo, candidatos parados e funil." |
| 8 | 2:00–2:25 | **Recrutador** → "Frontend React Pleno" → Ana Demo | Mostrar o relatório: 67%, tecnologias, currículo e o resultado do teste caso a caso | "No relatório estão a compatibilidade, o currículo e a correção do teste. A nota não pode ser alterada." |
| 9 | 2:25–2:40 | **Recrutador** → Reprovar | Clicar em "Confirmar reprovação" sem motivo, mostrar "Escolha o motivo da reprovação" e **Cancelar** | "Exceção: para reprovar, o motivo é obrigatório. E a decisão é sempre humana." |
| 10 | 2:40–2:55 | **Recrutador** → Criar vaga | Preencher só o título, clicar em "Salvar rascunho", mostrar os campos em vermelho e **Descartar e sair** | "Exceção: vaga incompleta não é salva; o sistema mostra o que falta." |
| 11 | 2:55–3:05 | Último slide ou home | Encerrar | "O código e a documentação estão no GitHub. Obrigado." |

**Cuidados:**
- Não confirme a reprovação (cena 9) nem salve a vaga (cena 10). Assim os dados da demonstração continuam prontos.
- O card "Do anúncio à proposta" mostra "Sem dados" em produção, porque nenhuma vaga chegou à proposta.
  Não é erro; o indicador aparece com dados no slide 8.
- Se errar uma cena, corte na edição. O vídeo precisa ser claro, não perfeito.
- Salve o vídeo no notebook da apresentação, num pendrive e na pasta de entrega do Drive.

---

## 4. Perguntas prováveis

| Pergunta | Resposta curta |
|---|---|
| A demanda pedia Python para a IA. Por que TypeScript? | O cálculo é o mesmo nas duas linguagens: comparar tecnologias e contar testes, sem modelo de IA treinado. Colocar em Python exigiria um segundo serviço no ar, mais custo e mais ponto de falha, sem nota melhor. A decisão está registrada (D11 em `specs/001-portal-candidatura/ers-divergences.md`) e a migração para Python é uma troca de módulo, não uma reescrita. |
| O código do candidato vai para o Judge0 público. E a privacidade? | É verdade, e o aviso de privacidade diz isso. Só o código do teste vai, sem nome nem e-mail. É uma limitação do plano gratuito: a evolução é rodar o Judge0 num servidor próprio, mudando só um endereço na configuração **[Limites]**, item 1. |
| Como vocês tratam a LGPD? | Telefone, currículo, código e comentários cifrados com AES-256; só recrutador e administrador veem dados do candidato (33 testes de acesso **[Testes]**); o cadastro mostra o link do aviso de privacidade; o candidato exporta os dados e exclui a conta pelo perfil. Depois da exclusão, o dado ainda pode ficar até 30 dias na cópia de segurança cifrada, como diz o aviso (`docs/incidente.md`). O prazo de guarda automático (spec 012) ainda é proposta. |
| Quanto custa? | O protótipo roda com custo zero, em planos gratuitos. A demanda limitava o protótipo a R$ 10.000 **[Demanda]**. Para produção, a ERS estima cerca de R$ 8.860 no primeiro ano e R$ 623 por mês depois (`CLTech - ERS v2.1.docx`, 1.2.4). |
| A IA decide sozinha quem passa? | Não. A nota é informativa e não pode ser alterada; o sistema nunca avança nem reprova sozinho. Quem decide é o recrutador, e reprovar exige um motivo. |
| O que ficou de fora? | O candidato poder desistir e pedir revisão humana (spec 011), o apagamento automático de dados antigos (spec 012) e o estudo de esforço da equipe que mediria o ganho real de tempo (FR-1008 da spec 010) **[Backlog]**. A meta de tempo e os candidatos parados (spec 010) entraram no PR #31. |
| Como vocês testaram? | 443 testes automáticos de lógica e banco e 124 de navegação, no computador e no celular, rodando a cada alteração no GitHub; 80% da lógica do servidor coberta. Não fizemos teste de carga, com leitor de tela nem com usuários reais **[Testes]**. |
| Isso funciona para muitas vagas e candidatos? | Foi feito e medido para protótipo, com dezenas de usuários. Não houve teste de carga; os pontos que limitam a escala estão em **[Limites]**, item 6. |

Regra para responder: se não souber, diga "não medimos isso" ou "isso está nas limitações". Não invente
número.

---

## 5. Identidade visual dos slides

Tirada do `DESIGN.md` e do `src/app/globals.css`, que é o que o site usa hoje.

| Elemento | Valor |
|---|---|
| Fonte dos títulos | **Outfit** (peso 600) |
| Fonte do texto | **Plus Jakarta Sans** |
| Fonte de código e números de teste | **JetBrains Mono** |
| Fundo | `#EEF3F9` (azul-acinzentado claro); cartões em branco `#FFFFFF` |
| Texto e títulos | navy `#0F1F39`; texto secundário `#5B6577` |
| Destaque de ação | azul royal `#3B68F7` (no máximo um elemento por slide) |
| Verde | verde-água `#39C9A5` **só para "passou" ou "aprovado"** (um check, uma barra); nunca como cor de texto |
| Erro | `#D1343A` |
| Símbolo | `public/brand/cltech-mark.png` |

Regras: sem emoji, sem gradiente, sem sombra; no máximo duas fontes por slide; capturas de tela com
borda fina `#E3E8EF`.

> **Atenção para quem coordena**: o pedido deste guia citava Geist e Geist Mono, fundo `#f2f4f7`, texto
> `#0d0f14` e verde `#12a26a`. Esses valores não aparecem no `DESIGN.md`, no `specs/003-identidade-visual`
> nem no CSS do site. A tabela acima usa o que o site de fato mostra, para os slides baterem com a
> demonstração. Se a equipe decidir outra identidade para os slides, troque só esta tabela.

---

## 6. Checklist do dia

**Na véspera**
- [ ] Gravação de tela e capturas copiadas no notebook e num pendrive.
- [ ] Ambiente local testado do zero: banco semeado, login do candidato demo e do recrutador.
- [ ] Se for usar produção: dados fictícios criados lá e login testado.
- [ ] Combinado quem fala cada slide (um responsável por fala) e quem opera a demonstração.

**30 minutos antes**
- [ ] Abrir `https://cltech-3aq.vercel.app` para "acordar" o site (a primeira carga, a frio, levou 2 s
      **[Testes]**, seção 5.1).
- [ ] Conferir se o Supabase não está pausado: abrir `/vagas`. Se der erro de banco, restaurar o
      projeto no painel do Supabase (`docs/deploy-vercel.md`, seção 7).
- [ ] Fazer login com as contas que vão aparecer na demonstração.
- [ ] Se for mostrar o teste de código ao vivo em produção, rodar um "Executar testes" antes para saber
      se o Judge0 público responde; se não, mostrar a candidatura da Carla, já corrigida.
- [ ] Abas abertas na ordem da demonstração; zoom do navegador em 125% para a plateia ler.
- [ ] Modo "não perturbe" no notebook; carregador ligado.

**Na hora**
- [ ] Mensagem central dita no começo e repetida no fim.
- [ ] Se algo falhar ao vivo, ir direto para a gravação, sem tentar consertar na frente do público.
