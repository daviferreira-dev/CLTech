import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { extractText } from "@/server/matching/text-extract";
import { parseResume } from "@/server/candidates/resume-parse";

// O PDF que os testes E2E enviam: se ele deixar de ser lido, o currículo vira FAILED e os
// fluxos de compatibilidade passam a testar só o caminho sem texto.
const PDF = readFileSync(path.join(__dirname, "../e2e/fixtures/cv-valido.pdf"));

describe("fixture cv-valido.pdf", () => {
  it("tem texto extraível e dele saem as competências", async () => {
    const text = await extractText(PDF, "application/pdf");
    expect(text).toContain("Ana Teste da Silva");

    const draft = parseResume(text!);
    expect(draft.technologies).toEqual(expect.arrayContaining(["React", "Node.js", "TypeScript", "PostgreSQL", "Docker"]));
    expect(draft.phone).toBe("(41) 99999-0000");
  });
});
