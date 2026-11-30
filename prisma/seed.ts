// Dados de demonstração (Sprint 1 a 3) — descritos em docs/entregas/Sprint3_Banco_de_Dados.md.
// Tudo fictício: nomes inventados, e-mails em example.com, senha única só para ambiente local.
// Idempotente: rodar de novo não duplica nada (cada bloco confere se já existe antes de criar).

import {
  Prisma,
  PrismaClient,
  type ApplicationStatus,
  type ProcessStageType,
  type RejectionReason,
  type WorkMode,
  type Seniority,
} from "@prisma/client";
import * as argon2 from "@node-rs/argon2";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { CHALLENGES } from "./challenges";
import { encrypt } from "../src/server/crypto";
import { computeScore } from "../src/server/matching/score";
import { INTERVIEW_CRITERIA } from "../src/lib/interviewCriteria";
import { isLocalStorage, localObjectPath } from "../src/server/storage";

const prisma = new PrismaClient();

const DEMO_PASSWORD = "Senha123!"; // só para ambiente de demonstração — nunca em produção

async function hashedPassword(): Promise<string> {
  return argon2.hash(DEMO_PASSWORD);
}

const STANDARD_PIPELINE: ProcessStageType[] = [
  "RESUME_ANALYSIS",
  "GITHUB_ANALYSIS",
  "CODE_TEST",
  "TECH_INTERVIEW",
  "FINAL_OFFER",
];

const SHORT_PIPELINE: ProcessStageType[] = [
  "RESUME_ANALYSIS",
  "HR_INTERVIEW",
  "TECH_INTERVIEW",
  "FINAL_OFFER",
];

interface JobSeed {
  title: string;
  description: string;
  location: string;
  workMode: WorkMode;
  seniority: Seniority;
  technologies: string[];
  pipeline: ProcessStageType[];
}

const JOBS: JobSeed[] = [
  {
    title: "Desenvolvedor(a) Backend Node.js Júnior",
    description: "Manutenção e evolução de APIs internas da 3aq.",
    location: "Fortaleza, CE",
    workMode: "REMOTE",
    seniority: "JUNIOR",
    technologies: ["Node.js", "TypeScript", "PostgreSQL"],
    pipeline: SHORT_PIPELINE,
  },
  {
    title: "Desenvolvedor(a) Frontend React Pleno",
    description: "Construção das telas do portal de recrutamento e produtos internos.",
    location: "Fortaleza, CE",
    workMode: "HYBRID",
    seniority: "MID",
    technologies: ["React", "TypeScript", "Tailwind"],
    pipeline: STANDARD_PIPELINE,
  },
  {
    title: "Engenheiro(a) de Software Sênior",
    description: "Arquitetura dos serviços de IA de triagem e avaliação técnica.",
    location: "Fortaleza, CE",
    workMode: "ONSITE",
    seniority: "SENIOR",
    technologies: ["Python", "FastAPI", "Docker"],
    pipeline: STANDARD_PIPELINE,
  },
  {
    title: "Estagiário(a) de Desenvolvimento",
    description: "Apoio ao time de desenvolvimento em tarefas de manutenção.",
    location: "Fortaleza, CE",
    workMode: "ONSITE",
    seniority: "INTERN",
    technologies: ["JavaScript", "Git"],
    pipeline: SHORT_PIPELINE,
  },
  {
    title: "Desenvolvedor(a) Full-Stack Pleno",
    description: "Features ponta a ponta no portal CLTech, do banco à interface.",
    location: "Remoto (Brasil)",
    workMode: "REMOTE",
    seniority: "MID",
    technologies: ["React", "Node.js", "PostgreSQL"],
    pipeline: STANDARD_PIPELINE,
  },
];

const DEMO_RESUME_TEXT =
  "Candidato Demo. Desenvolvedor com experiência em React, TypeScript, Node.js, PostgreSQL e Git.";

async function main() {
  const passwordHash = await hashedPassword();

  const recruiter = await prisma.user.upsert({
    where: { email: "recrutador@3aq.dev" },
    update: {},
    create: {
      name: "Recrutador 3aq",
      email: "recrutador@3aq.dev",
      passwordHash,
      role: "RECRUITER",
    },
  });

  const admin = await prisma.user.upsert({
    where: { email: "admin@3aq.dev" },
    update: {},
    create: {
      name: "Administrador 3aq",
      email: "admin@3aq.dev",
      passwordHash,
      role: "ADMIN",
    },
  });

  console.log(`Seed: recrutador (${recruiter.email}) e admin (${admin.email}) prontos.`);

  for (const jobSeed of JOBS) {
    const existing = await prisma.job.findFirst({ where: { title: jobSeed.title } });
    if (existing) continue;

    await prisma.job.create({
      data: {
        title: jobSeed.title,
        description: jobSeed.description,
        company: "3aq Tecnologia",
        location: jobSeed.location,
        workMode: jobSeed.workMode,
        seniority: jobSeed.seniority,
        technologies: jobSeed.technologies,
        minimumRequirements: `Conhecimento em ${jobSeed.technologies.join(", ")}.`,
        status: "PUBLISHED",
        // Antes das candidaturas do cenário: o painel mede o tempo a partir da publicação.
        publishedAt: daysAgo(20),
        createdById: recruiter.id,
        stages: {
          create: jobSeed.pipeline.map((type, index) => ({
            type,
            order: index,
            config: {},
          })),
        },
      },
    });
  }

  console.log(`Seed: ${JOBS.length} vagas publicadas.`);

  const challengeIds: string[] = [];
  for (const challengeSeed of CHALLENGES) {
    const existing = await prisma.challenge.findFirst({ where: { title: challengeSeed.title } });
    const challenge =
      existing ??
      (await prisma.challenge.create({
        data: { ...challengeSeed, testCases: challengeSeed.testCases as unknown as Prisma.InputJsonValue },
      }));
    challengeIds.push(challenge.id);
  }
  console.log(`Seed: ${CHALLENGES.length} desafios no catálogo.`);

  // As vagas de demonstração já nascem publicadas com CODE_TEST no pipeline: sem desafio
  // configurado, o candidato que chega à etapa ficaria travado (spec 005).
  const firstChallenge = await prisma.challenge.findUniqueOrThrow({ where: { id: challengeIds[0] } });
  const unconfiguredStages = await prisma.processStage.findMany({
    where: { type: "CODE_TEST", job: { title: { in: JOBS.map((job) => job.title) } } },
  });
  for (const stage of unconfiguredStages) {
    if ((stage.config as { challengeId?: string } | null)?.challengeId) continue;
    await prisma.processStage.update({
      where: { id: stage.id },
      data: {
        config: { challengeId: firstChallenge.id, languages: firstChallenge.languages, timeLimitMinutes: 60, maxTestRuns: 20 },
      },
    });
  }

  // Vaga encerrada com candidatura pré-existente — edge case do spec.md
  // ("vaga despublicada com candidatos inscritos").
  let closedJob = await prisma.job.findFirst({ where: { title: "Vaga Encerrada — Suporte Técnico" } });
  if (!closedJob) {
    closedJob = await prisma.job.create({
      data: {
        title: "Vaga Encerrada — Suporte Técnico",
        description: "Vaga de demonstração já encerrada.",
        company: "3aq Tecnologia",
        location: "Fortaleza, CE",
        workMode: "ONSITE",
        seniority: "JUNIOR",
        technologies: ["Suporte"],
        minimumRequirements: "Experiência com suporte técnico N1.",
        status: "CLOSED",
        publishedAt: new Date(),
        createdById: recruiter.id,
        stages: {
          create: [{ type: "RESUME_ANALYSIS", order: 0, config: {} }],
        },
      },
      include: { stages: true },
    });
  }

  const demoCandidateUser = await prisma.user.upsert({
    where: { email: "candidato.demo@example.com" },
    update: {},
    create: {
      name: "Candidato Demo",
      email: "candidato.demo@example.com",
      passwordHash,
      role: "CANDIDATE",
    },
  });

  const demoCandidate = await prisma.candidate.upsert({
    where: { userId: demoCandidateUser.id },
    update: {},
    create: {
      userId: demoCandidateUser.id,
      city: "Fortaleza",
      state: "CE",
      technologies: ["React", "TypeScript", "Node.js", "PostgreSQL", "Git"],
    },
  });

  const demoResume = await prisma.resume.findFirst({ where: { candidateId: demoCandidate.id } });
  const resume =
    demoResume ??
    (await prisma.resume.create({
      data: {
        candidateId: demoCandidate.id,
        storageKey: "resumes/demo/cv-seed.pdf",
        originalFilename: "cv-seed.pdf",
        mimeType: "application/pdf",
        sizeBytes: 102400,
        isCurrent: true,
        extractedText: encrypt(DEMO_RESUME_TEXT),
        parseStatus: "PARSED",
      },
    }));
  if (!resume.extractedText) {
    await prisma.resume.update({
      where: { id: resume.id },
      data: { extractedText: encrypt(DEMO_RESUME_TEXT), parseStatus: "PARSED" },
    });
  }

  // Grava o arquivo da linha Resume no storage local (cifrado como uploadResume grava), senão
  // o download do currículo do candidato demo não tem o que entregar. No bucket remoto, não.
  if (isLocalStorage()) {
    const file = localObjectPath(resume.storageKey);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, encrypt(demoPdf("Candidato Demo - Suporte Tecnico").toString("base64")), "utf8");
  }

  // Compatibilidade do candidato demo nas vagas publicadas (o roteiro do manual promete).
  // Só cria o que falta: um score já emitido não é recalculado (RN003).
  const publishedJobs = await prisma.job.findMany({
    where: { status: "PUBLISHED", title: { in: JOBS.map((job) => job.title) } },
    select: { id: true, technologies: true },
  });
  for (const job of publishedJobs) {
    const result = computeScore(job.technologies, {
      resumeText: DEMO_RESUME_TEXT,
      githubLanguages: null,
    });
    if (!result) continue;
    await prisma.jobMatch.upsert({
      where: { candidateId_jobId: { candidateId: demoCandidate.id, jobId: job.id } },
      update: {},
      create: {
        candidateId: demoCandidate.id,
        jobId: job.id,
        score: result.score,
        justification: { matched: result.matched, missing: result.missing },
      },
    });
  }

  const closedJobStage = await prisma.processStage.findFirstOrThrow({
    where: { jobId: closedJob.id },
    orderBy: { order: "asc" },
  });

  await prisma.application.upsert({
    where: { candidateId_jobId: { candidateId: demoCandidate.id, jobId: closedJob.id } },
    update: {},
    create: {
      candidateId: demoCandidate.id,
      jobId: closedJob.id,
      resumeId: resume.id,
      currentStageId: closedJobStage.id,
      status: "IN_PROGRESS",
    },
  });

  console.log("Seed: vaga encerrada com candidatura pré-existente criada.");

  await seedScenario(recruiter.id, challengeIds[0]!);
  console.log(`Seed: senha de demonstração para todos os usuários acima: ${DEMO_PASSWORD}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

// ---------------------------------------------------------------------------
// Cenário de demonstração da Mostra: vagas abertas, rascunho e fechadas; candidatos em cada
// etapa; teste de código corrigido; ficha de entrevista do RH; modelos de e-mail.
// ---------------------------------------------------------------------------

const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (n: number) => new Date(Date.now() - n * DAY);

interface PersonSeed {
  key: string; // parte do e-mail: <key>@example.com
  name: string;
  city: string;
  headline: string;
  technologies: string[];
  resumeText: string;
  github?: { username: string; languages: { name: string; share: number }[]; repos: number; activity: number; followers: number };
}

const PEOPLE: PersonSeed[] = [
  { key: "ana.lima", name: "Ana Lima", city: "Fortaleza", headline: "Dev Backend Júnior", technologies: ["Node.js", "TypeScript", "PostgreSQL"], resumeText: "Ana Lima. Desenvolvedora backend com projetos em Node.js, TypeScript e PostgreSQL. Estágio em APIs REST." },
  { key: "bruno.carvalho", name: "Bruno Carvalho", city: "Recife", headline: "Dev Backend", technologies: ["Node.js", "TypeScript", "PostgreSQL", "Docker"], resumeText: "Bruno Carvalho. Backend com Node.js, TypeScript, PostgreSQL e Docker. Dois anos em APIs de pagamento fictícias." },
  { key: "carla.menezes", name: "Carla Menezes", city: "Fortaleza", headline: "Dev Frontend Pleno", technologies: ["React", "TypeScript", "Tailwind"], resumeText: "Carla Menezes. Frontend com React, TypeScript e Tailwind. Design system e acessibilidade." },
  { key: "diego.rocha", name: "Diego Rocha", city: "Sobral", headline: "Dev Frontend", technologies: ["React", "JavaScript"], resumeText: "Diego Rocha. Interfaces em React e JavaScript. Aprendendo TypeScript." },
  { key: "elisa.ferraz", name: "Elisa Ferraz", city: "Natal", headline: "Dev Web", technologies: ["React", "CSS"], resumeText: "Elisa Ferraz. Páginas em React e CSS, foco em layout." },
  {
    key: "felipe.andrade",
    name: "Felipe Andrade",
    city: "Fortaleza",
    headline: "Dev Full-Stack",
    technologies: ["React", "Node.js", "PostgreSQL"],
    resumeText: "Felipe Andrade. Full-stack com React, Node.js e PostgreSQL. Projetos abertos no GitHub.",
    github: {
      username: "felipe-andrade-demo",
      languages: [
        { name: "TypeScript", share: 0.55 },
        { name: "JavaScript", share: 0.3 },
        { name: "SQL", share: 0.15 },
      ],
      repos: 14,
      activity: 87,
      followers: 23,
    },
  },
  { key: "gabriela.nunes", name: "Gabriela Nunes", city: "Fortaleza", headline: "Dev Full-Stack Júnior", technologies: ["React", "Node.js"], resumeText: "Gabriela Nunes. Full-stack júnior com React e Node.js." },
  { key: "iara.campos", name: "Iara Campos", city: "Fortaleza", headline: "Analista de Dados", technologies: ["SQL", "Python", "Power BI"], resumeText: "Iara Campos. Análise de dados com SQL, Python e Power BI." },
  { key: "joel.pires", name: "Joel Pires", city: "Fortaleza", headline: "Analista de Dados Júnior", technologies: ["SQL", "Excel"], resumeText: "Joel Pires. Relatórios em SQL e Excel." },
];

interface ExtraJob extends JobSeed {
  status: "CLOSED" | "DRAFT";
  publishedDaysAgo?: number;
}

const EXTRA_JOBS: ExtraJob[] = [
  {
    title: "Analista de Dados Júnior",
    description: "Dashboards e consultas para o time de produto. Vaga preenchida: demonstra o encerramento por posições ocupadas.",
    location: "Fortaleza, CE",
    workMode: "HYBRID",
    seniority: "JUNIOR",
    technologies: ["SQL", "Python", "Power BI"],
    pipeline: ["RESUME_ANALYSIS", "HR_INTERVIEW", "FINAL_OFFER"],
    status: "CLOSED",
    publishedDaysAgo: 40,
  },
  {
    title: "Analista de QA Pleno",
    description: "Rascunho: ainda falta montar o pipeline e publicar. Demonstra o construtor de vagas.",
    location: "Remoto (Brasil)",
    workMode: "REMOTE",
    seniority: "MID",
    technologies: ["Cypress", "Playwright"],
    pipeline: ["RESUME_ANALYSIS", "TECH_INTERVIEW"],
    status: "DRAFT",
  },
];

type StageRef = { id: string; type: ProcessStageType; order: number };

async function seedScenario(recruiterId: string, challengeId: string) {
  const passwordHash = await hashedPassword();
  const challenge = await prisma.challenge.findUniqueOrThrow({ where: { id: challengeId } });
  const cases = challenge.testCases as unknown as { input: string; expectedOutput: string; hidden: boolean }[];

  // --- modelo de e-mail livre (os 10 padrões já vêm da migration) -------------------------
  const welcome =
    (await prisma.emailTemplate.findFirst({ where: { name: "Boas-vindas ao time (modelo livre)" } })) ??
    (await prisma.emailTemplate.create({
      data: {
        name: "Boas-vindas ao time (modelo livre)",
        subject: "Bem-vindo(a) à {{empresa}}! — {{vaga}}",
        body: "Foi um prazer conhecer você durante o processo da vaga {{vaga}}. Nossa equipe entrará em contato com os próximos passos da contratação.",
      },
    }));

  // --- vagas extras (fechada por preenchimento e rascunho) --------------------------------
  const extraJobs: Record<string, { id: string; stages: StageRef[] }> = {};
  for (const job of EXTRA_JOBS) {
    const found = await prisma.job.findFirst({ where: { title: job.title }, include: { stages: { orderBy: { order: "asc" } } } });
    extraJobs[job.title] =
      found ??
      (await prisma.job.create({
        data: {
          title: job.title,
          description: job.description,
          company: "3aq Tecnologia",
          location: job.location,
          workMode: job.workMode,
          seniority: job.seniority,
          technologies: job.technologies,
          minimumRequirements: `Conhecimento em ${job.technologies.join(", ")}.`,
          status: job.status,
          publishedAt: job.status === "DRAFT" ? null : daysAgo(job.publishedDaysAgo ?? 0),
          createdById: recruiterId,
          // E-mail de aprovado desta vaga usa o modelo livre da biblioteca (modo TEMPLATE).
          ...(job.status === "CLOSED" ? { approvedEmailMode: "TEMPLATE" as const, approvedEmailTemplateId: welcome.id } : {}),
          stages: {
            create: job.pipeline.map((type, order) => ({
              type,
              order,
              // Uma posição na proposta final: aprovar o primeiro candidato fecha a vaga.
              config: type === "FINAL_OFFER" ? { positions: 1 } : {},
            })),
          },
        },
        include: { stages: { orderBy: { order: "asc" } } },
      }));
  }

  // Uma etapa com e-mail próprio (modo CUSTOM) para mostrar a personalização por etapa.
  const fullStackStages = await prisma.processStage.findMany({
    where: { type: "TECH_INTERVIEW", job: { title: "Desenvolvedor(a) Full-Stack Pleno" } },
  });
  for (const stage of fullStackStages) {
    if (stage.emailMode !== "DEFAULT") continue;
    await prisma.processStage.update({
      where: { id: stage.id },
      data: {
        emailMode: "CUSTOM",
        emailSubject: "Sua entrevista técnica — {{vaga}}",
        emailBody: "Parabéns por chegar à entrevista técnica da vaga {{vaga}}. Prepare-se para conversar sobre arquitetura e sobre o código que você já escreveu.",
      },
    });
  }

  // --- candidatos -------------------------------------------------------------------------
  const people: Record<string, { candidateId: string; resumeId: string }> = {};
  for (const person of PEOPLE) {
    const email = `${person.key}@example.com`;
    const user = await prisma.user.upsert({
      where: { email },
      update: {},
      create: { name: person.name, email, passwordHash, role: "CANDIDATE", emailVerified: daysAgo(60) },
    });
    const candidate = await prisma.candidate.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        phone: encrypt("(85) 99999-0000"),
        city: person.city,
        state: "CE",
        headline: person.headline,
        summary: `${person.headline} em busca de novos desafios. Perfil fictício para demonstração.`,
        technologies: person.technologies,
        softSkills: ["Comunicação", "Trabalho em equipe"],
      },
    });
    const resume =
      (await prisma.resume.findFirst({ where: { candidateId: candidate.id, isCurrent: true } })) ??
      (await prisma.resume.create({
        data: {
          candidateId: candidate.id,
          storageKey: `resumes/demo/${person.key}.pdf`,
          originalFilename: `cv-${person.key}.pdf`,
          mimeType: "application/pdf",
          sizeBytes: 90000,
          extractedText: encrypt(person.resumeText),
          parseStatus: "PARSED",
        },
      }));
    // Arquivo do currículo no storage local, cifrado como uploadResume grava (no bucket remoto, não).
    if (isLocalStorage()) {
      const file = localObjectPath(resume.storageKey);
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(file, encrypt(demoPdf(`${person.name} - curriculo ficticio`).toString("base64")), "utf8");
    }
    if (person.github) {
      await prisma.externalAccount.upsert({
        where: { candidateId_provider: { candidateId: candidate.id, provider: "GITHUB" } },
        update: {},
        create: {
          candidateId: candidate.id,
          provider: "GITHUB",
          externalUsername: person.github.username,
          url: `https://github.com/${person.github.username}`,
          status: "CONNECTED",
          lastSyncedAt: daysAgo(2),
        },
      });
      await prisma.githubProfile.upsert({
        where: { candidateId: candidate.id },
        update: {},
        create: {
          candidateId: candidate.id,
          publicRepoCount: person.github.repos,
          languages: person.github.languages,
          activityLast90Days: person.github.activity,
          followers: person.github.followers,
          collectedAt: daysAgo(2),
        },
      });
    }
    people[person.key] = { candidateId: candidate.id, resumeId: resume.id };
  }

  // --- candidaturas -----------------------------------------------------------------------
  const apply = async (opts: {
    person: string;
    jobTitle: string;
    stageOrder: number; // etapa atual (ou a última percorrida, se encerrada)
    status: ApplicationStatus;
    appliedDaysAgo: number;
    reason?: RejectionReason;
    feedback?: string;
    meetingAtStage?: number[]; // ordens das entrevistas com reunião marcada
  }) => {
    const p = PEOPLE.find((x) => x.key === opts.person)!;
    const ref = people[opts.person]!;
    const job =
      extraJobs[opts.jobTitle] ??
      (await prisma.job.findFirstOrThrow({ where: { title: opts.jobTitle }, include: { stages: { orderBy: { order: "asc" } } } }));
    const stages: StageRef[] = job.stages;
    const existing = await prisma.application.findUnique({ where: { candidateId_jobId: { candidateId: ref.candidateId, jobId: job.id } } });
    if (existing) return { application: existing, stages };

    const { technologies } = await prisma.job.findUniqueOrThrow({ where: { id: job.id }, select: { technologies: true } });
    const score = computeScore(technologies, { resumeText: [p.resumeText, ...p.technologies].join("\n"), githubLanguages: null }) ?? {
      score: 0,
      matched: [],
      missing: technologies,
    };
    const applied = daysAgo(opts.appliedDaysAgo);
    const current = stages.find((s) => s.order === opts.stageOrder)!;

    const application = await prisma.application.create({
      data: {
        candidateId: ref.candidateId,
        jobId: job.id,
        resumeId: ref.resumeId,
        currentStageId: current.id,
        status: opts.status,
        matchScore: score.score,
        matchScoreStatus: "CALCULATED",
        appliedAt: applied,
        rejectionReason: opts.reason ?? null,
        rejectionFeedback: opts.feedback ? encrypt(opts.feedback) : null,
      },
    });
    await prisma.evaluation.create({
      data: {
        applicationId: application.id,
        type: "RESUME_MATCH",
        score: score.score,
        justification: { matched: score.matched, missing: score.missing },
        createdAt: applied,
      },
    });

    // Histórico: uma linha por etapa percorrida; a atual fica aberta (exitedAt nulo) se em andamento.
    for (const stage of stages.filter((s) => s.order <= opts.stageOrder)) {
      const entered = new Date(applied.getTime() + stage.order * 2 * DAY);
      const open = stage.order === opts.stageOrder && opts.status === "IN_PROGRESS";
      const meeting = opts.meetingAtStage?.includes(stage.order);
      await prisma.applicationStageHistory.create({
        data: {
          applicationId: application.id,
          stageId: stage.id,
          enteredAt: entered,
          exitedAt: open ? null : new Date(entered.getTime() + 2 * DAY),
          decidedByUserId: open ? null : recruiterId,
          meetingAt: meeting ? new Date(Date.now() + 3 * DAY) : null,
          meetingUrl: meeting ? `https://meet.example.com/cltech-${opts.person}` : null,
        },
      });
    }
    return { application, stages };
  };

  const hrForm = async (a: { application: { id: string }; stages: StageRef[] }, values: number[], comment: string) => {
    if (await prisma.interviewEvaluation.findFirst({ where: { applicationId: a.application.id } })) return;
    await prisma.interviewEvaluation.create({
      data: {
        applicationId: a.application.id,
        stageId: a.stages.find((s) => s.type === "HR_INTERVIEW")!.id,
        evaluatorUserId: recruiterId,
        scores: Object.fromEntries(INTERVIEW_CRITERIA.HR_INTERVIEW!.map((c, i) => [c.key, values[i % values.length]!])),
        comment: encrypt(comment),
        recommendation: "ADVANCE",
      },
    });
  };

  // Ana, Bruno e Carla estão há mais de 7 dias na etapa: aparecem como "candidatos parados" (spec 010).
  // Backend Júnior (RESUME, HR, TECH, FINAL): Ana na entrevista de RH, Bruno já passou pelo RH.
  await apply({ person: "ana.lima", jobTitle: "Desenvolvedor(a) Backend Node.js Júnior", stageOrder: 1, status: "IN_PROGRESS", appliedDaysAgo: 11, meetingAtStage: [1] });
  const bruno = await apply({ person: "bruno.carvalho", jobTitle: "Desenvolvedor(a) Backend Node.js Júnior", stageOrder: 2, status: "IN_PROGRESS", appliedDaysAgo: 12, meetingAtStage: [1, 2] });
  await hrForm(bruno, [5, 4, 4], "Comunicação clara e boa motivação. Recomendo seguir para a entrevista técnica.");

  // Frontend Pleno (RESUME, GITHUB, CODE_TEST, TECH, FINAL): três pessoas na etapa de código.
  const carla = await apply({ person: "carla.menezes", jobTitle: "Desenvolvedor(a) Frontend React Pleno", stageOrder: 2, status: "IN_PROGRESS", appliedDaysAgo: 14 });
  const diego = await apply({ person: "diego.rocha", jobTitle: "Desenvolvedor(a) Frontend React Pleno", stageOrder: 2, status: "IN_PROGRESS", appliedDaysAgo: 5 });
  const elisa = await apply({
    person: "elisa.ferraz",
    jobTitle: "Desenvolvedor(a) Frontend React Pleno",
    stageOrder: 2,
    status: "REJECTED",
    appliedDaysAgo: 14,
    reason: "CODE_TEST_SCORE",
    feedback: "Obrigado pelo esforço. O código não passou em parte dos casos de teste. Pratique entrada e saída padrão e tente de novo no futuro.",
  });
  const codeStage = (a: { stages: StageRef[] }) => a.stages.find((s) => s.type === "CODE_TEST")!.id;
  const solution = "import sys\n\nprint(sum(int(x) for x in sys.stdin.read().split()))\n";
  const wrongSolution = "import sys\n\nprint(len(sys.stdin.read().split()))\n";
  // Carla: enviou e a correção automática terminou com 100%. Elisa: 50% e foi reprovada por nota.
  await gradedSubmission(carla.application.id, codeStage(carla), challengeId, "python", solution, cases, [true, true, true, true], 100, 4);
  await gradedSubmission(elisa.application.id, codeStage(elisa), challengeId, "python", wrongSolution, cases, [true, false, true, false], 50, 8);
  // Diego: abriu o teste e escreve (rascunho com autosave, 3 execuções de teste usadas).
  if (!(await prisma.codeDraft.findUnique({ where: { applicationId_challengeId: { applicationId: diego.application.id, challengeId } } }))) {
    await prisma.codeDraft.create({
      data: {
        applicationId: diego.application.id,
        challengeId,
        stageId: codeStage(diego),
        language: "python",
        sourceCode: encrypt("import sys\n\nnumbers = sys.stdin.read().split()\n# falta somar\n"),
        testRunCount: 3,
        startedAt: new Date(Date.now() - 20 * 60 * 1000),
      },
    });
  }

  // Full-Stack Pleno: Felipe na análise de GitHub (com a coleta e a avaliação), Gabriela recém-chegada.
  const felipe = await apply({ person: "felipe.andrade", jobTitle: "Desenvolvedor(a) Full-Stack Pleno", stageOrder: 1, status: "IN_PROGRESS", appliedDaysAgo: 4 });
  if (!(await prisma.evaluation.findFirst({ where: { applicationId: felipe.application.id, type: "GITHUB_ANALYSIS" } }))) {
    const gh = PEOPLE.find((x) => x.key === "felipe.andrade")!.github!;
    const job = await prisma.job.findFirstOrThrow({ where: { title: "Desenvolvedor(a) Full-Stack Pleno" } });
    const r = computeScore(job.technologies, {
      resumeText: null,
      githubLanguages: gh.languages.map((l) => ({ name: l.name, bytes: Math.round(l.share * 100000), share: l.share })),
    });
    await prisma.evaluation.create({
      data: { applicationId: felipe.application.id, type: "GITHUB_ANALYSIS", score: r?.score ?? 0, justification: { matched: r?.matched ?? [], missing: r?.missing ?? [] } },
    });
  }
  await apply({ person: "gabriela.nunes", jobTitle: "Desenvolvedor(a) Full-Stack Pleno", stageOrder: 0, status: "IN_PROGRESS", appliedDaysAgo: 1 });

  // Analista de Dados (vaga fechada): Iara aprovada na proposta final; Joel reprovado ao preencher a vaga.
  const iara = await apply({ person: "iara.campos", jobTitle: "Analista de Dados Júnior", stageOrder: 2, status: "APPROVED", appliedDaysAgo: 30 });
  await hrForm(iara, [5, 5, 4], "Excelente alinhamento com a vaga e com a cultura do time.");
  await apply({ person: "joel.pires", jobTitle: "Analista de Dados Júnior", stageOrder: 1, status: "REJECTED", appliedDaysAgo: 28, reason: "POSITION_FILLED" });

  // Compatibilidade pré-calculada de cada candidato nas vagas publicadas (a listagem mostra o %).
  const published = await prisma.job.findMany({ where: { status: "PUBLISHED" }, select: { id: true, technologies: true } });
  for (const person of PEOPLE) {
    for (const job of published) {
      const r = computeScore(job.technologies, { resumeText: [person.resumeText, ...person.technologies].join("\n"), githubLanguages: null });
      if (!r) continue;
      await prisma.jobMatch.upsert({
        where: { candidateId_jobId: { candidateId: people[person.key]!.candidateId, jobId: job.id } },
        update: {},
        create: { candidateId: people[person.key]!.candidateId, jobId: job.id, score: r.score, justification: { matched: r.matched, missing: r.missing } },
      });
    }
  }

  console.log(`Seed: cenário da Mostra pronto — ${PEOPLE.length} candidatos, ${EXTRA_JOBS.length} vagas extras, teste de código corrigido, fichas do RH e modelo de e-mail livre.`);
}

/** Submissão já corrigida (QUEUED → COMPLETED) com a Avaliação CODE_TEST, como o corretor grava. */
async function gradedSubmission(
  applicationId: string,
  stageId: string,
  challengeId: string,
  language: string,
  sourceCode: string,
  cases: { input: string; expectedOutput: string; hidden: boolean }[],
  passes: boolean[],
  score: number,
  submittedDaysAgo: number,
) {
  if (await prisma.codeSubmission.findUnique({ where: { applicationId_challengeId: { applicationId, challengeId } } })) return;
  const submittedAt = daysAgo(submittedDaysAgo);
  await prisma.codeDraft.create({
    data: { applicationId, challengeId, stageId, language, sourceCode: encrypt(sourceCode), testRunCount: 4, startedAt: new Date(submittedAt.getTime() - 40 * 60 * 1000) },
  });
  const evaluation = await prisma.evaluation.create({
    data: {
      applicationId,
      type: "CODE_TEST",
      score,
      createdAt: submittedAt,
      justification: {
        language,
        passed: passes.filter(Boolean).length,
        total: cases.length,
        compileError: false,
        cases: cases.map((c, index) => ({
          index,
          hidden: c.hidden,
          outcome: passes[index] ? "PASSED" : "FAILED",
          actualOutput: passes[index] ? c.expectedOutput : "0",
          diagnostics: "",
        })),
      } as Prisma.InputJsonValue,
    },
  });
  await prisma.codeSubmission.create({
    data: {
      applicationId,
      challengeId,
      language,
      sourceCode: encrypt(sourceCode),
      submittedAt,
      executionStatus: "COMPLETED",
      gradingStartedAt: submittedAt,
      submittedBy: "CANDIDATE",
      evaluationId: evaluation.id,
    },
  });
}

/** PDF mínimo de uma página com uma linha de texto, com a tabela xref correta. */
function demoPdf(text: string): Buffer {
  const content = `BT /F1 18 Tf 72 720 Td (${text}) Tj ET`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = objects.map((body, i) => {
    const offset = pdf.length;
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
    return offset;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("");
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf, "latin1");
}
