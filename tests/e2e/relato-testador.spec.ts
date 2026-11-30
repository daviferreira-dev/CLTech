// Relato do testador: data da formação com formato evidente, excluir rascunho, reabrir e
// arquivar vaga encerrada, remover currículo.
import { test, expect, type Page } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chooseOption } from "./fixtures/select";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const unique = () => `${Date.now()}-${Math.floor(Math.random() * 1e6)}`;

async function loginAsRecruiter(page: Page) {
  await page.goto("/entrar");
  await page.getByLabel("E-mail").fill("recrutador@3aq.dev");
  await page.getByLabel("Senha", { exact: true }).fill("Senha123!");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).toHaveURL(/\/recrutamento$/);
}

async function signUpCandidate(page: Page) {
  await page.goto("/cadastro");
  await page.getByLabel("Nome").fill("Pessoa Relato");
  await page.getByLabel("E-mail").fill(`e2e-relato-${unique()}@example.com`);
  await page.getByLabel("Senha", { exact: true }).fill("senhaSegura123");
  await page.getByRole("button", { name: "Criar conta", exact: true }).click();
  await expect(page).toHaveURL(/\/vagas$/);
}

/** Cria a vaga pela API (mesma sessão da página); `publish` publica e `close` encerra. */
async function createJob(page: Page, title: string, { publish = false, close = false } = {}) {
  const created = await page.request.post("/api/recruiter/jobs", {
    data: {
      title,
      description: "Descrição E2E.",
      company: "3aq",
      location: "Remoto",
      workMode: "REMOTE",
      seniority: "JUNIOR",
      technologies: ["Go"],
      minimumRequirements: "Go.",
    },
  });
  expect(created.status()).toBe(201);
  const { id } = (await created.json()) as { id: string };
  if (publish || close) {
    expect((await page.request.put(`/api/recruiter/jobs/${id}/stages`, { data: { stages: [{ type: "RESUME_ANALYSIS" }] } })).ok()).toBe(true);
    expect((await page.request.post(`/api/recruiter/jobs/${id}/publish`)).ok()).toBe(true);
  }
  if (close) expect((await page.request.post(`/api/recruiter/jobs/${id}/close`)).ok()).toBe(true);
  return id;
}

const jobCard = (page: Page, title: string) => page.getByRole("listitem").filter({ hasText: title });

test("recrutador exclui um rascunho sem candidaturas, com confirmação", async ({ page }) => {
  await loginAsRecruiter(page);
  const title = `Rascunho E2E ${unique()}`;
  await createJob(page, title);

  await page.goto("/recrutamento/vagas");
  await jobCard(page, title).getByRole("button", { name: "Excluir rascunho" }).click();
  await expect(page.getByRole("dialog")).toContainText("Não dá para desfazer");
  await page.getByRole("dialog").getByRole("button", { name: "Excluir rascunho" }).click();

  await expect(page.getByText("Rascunho excluído.")).toBeVisible();
  await expect(jobCard(page, title)).toHaveCount(0);
});

test("recrutador reabre uma vaga encerrada; a confirmação explica quem continua reprovado", async ({ page }) => {
  await loginAsRecruiter(page);
  const title = `Encerrada E2E ${unique()}`;
  await createJob(page, title, { close: true });

  await page.goto("/recrutamento/vagas");
  await jobCard(page, title).getByRole("button", { name: "Reabrir" }).click();
  await expect(page.getByRole("dialog")).toContainText("não pode se candidatar de novo");
  await page.getByRole("button", { name: "Reabrir vaga" }).click();

  await expect(page.getByText("Vaga reaberta.")).toBeVisible();
  await expect(jobCard(page, title)).toContainText("Publicada");
  await page.goto("/vagas");
  await expect(page.getByText(title)).toBeVisible();
});

test("recrutador arquiva e desarquiva uma vaga encerrada", async ({ page }) => {
  await loginAsRecruiter(page);
  const title = `Arquivar E2E ${unique()}`;
  await createJob(page, title, { close: true });

  await page.goto("/recrutamento/vagas");
  await jobCard(page, title).getByRole("button", { name: "Arquivar" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Arquivar" }).click();
  await expect(page.getByText("Vaga arquivada.")).toBeVisible();
  await expect(jobCard(page, title)).toHaveCount(0);

  await page.getByRole("button", { name: "Arquivadas", exact: true }).click();
  await expect(page.getByRole("button", { name: "Arquivadas", exact: true })).toHaveAttribute("aria-pressed", "true");
  await jobCard(page, title).getByRole("button", { name: "Desarquivar" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Desarquivar" }).click();
  await expect(page.getByText("Vaga desarquivada.")).toBeVisible();
  await expect(jobCard(page, title)).toHaveCount(0);

  await page.getByRole("button", { name: "Ativas", exact: true }).click();
  await expect(jobCard(page, title)).toContainText("Encerrada");
});

test("candidato remove o currículo, com confirmação que fala das candidaturas e da exclusão de conta", async ({ page }) => {
  await signUpCandidate(page);
  await page.goto("/perfil");
  await page.setInputFiles('input[type="file"]', path.join(__dirname, "fixtures", "cv-valido.pdf"));
  await expect(page.getByText(/cv-valido\.pdf/)).toBeVisible();

  await page.getByRole("button", { name: "Remover currículo" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("As candidaturas que você já enviou guardam o currículo enviado");
  await expect(dialog).toContainText("Excluir minha conta");
  await dialog.getByRole("button", { name: "Remover currículo" }).click();

  await expect(page.getByText("Currículo removido e apagado.")).toBeVisible();
  await expect(page.getByText("Nenhum currículo enviado ainda.")).toBeVisible();
  await expect(page.getByText(/cv-valido\.pdf/)).toHaveCount(0);
});

test("data da formação mostra o formato MM/AAAA e o erro traz o exemplo", async ({ page }) => {
  await signUpCandidate(page);
  await page.goto("/perfil");

  await page.getByRole("button", { name: "+ Adicionar formação" }).click();
  await page.getByLabel("Curso").fill("Análise e Desenvolvimento de Sistemas");
  await page.getByLabel("Instituição").fill("IFCE");
  await chooseOption(page.getByLabel("Nível"), "Graduação");
  const start = page.getByLabel("Início");
  await expect(start).toHaveAttribute("placeholder", "MM/AAAA");
  await expect(page.getByText("Ex.: 03/2024").first()).toBeVisible();

  await start.fill("3/24");
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  await expect(page.getByText("por exemplo 03/2024")).toBeVisible();

  await start.fill("03/2024");
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  await expect(page.getByText("Alterações salvas.")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Início")).toHaveValue("03/2024");
});
