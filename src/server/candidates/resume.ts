// RF02 / FR-014 / FR-015 / FR-016 / R5 — validação de servidor é a autoridade:
// extensão e MIME são falsificáveis, magic number não.

import { prisma } from "@/lib/prisma";
import { ApiError, Errors, logSafeError } from "@/lib/errors";
import { deletePrivateObjects, uploadPrivateObject } from "@/server/storage";
import { encrypt, encryptOrNull } from "@/server/crypto";
import { MAX_RESUME_SIZE_BYTES, ALLOWED_RESUME_MIME_TYPES } from "@/lib/validation/profile";
import { extractText } from "@/server/matching/text-extract";
import { recomputeJobMatchesForCandidate } from "@/server/matching/recompute";
import { parseResume } from "@/server/candidates/resume-parse";
import type { ProfileDraft } from "@/lib/profile-form";
import { keepAlive } from "@/server/background";
import { LIMITS, enforce } from "@/server/auth/rate-limit";

const PDF_MAGIC = Buffer.from("%PDF");
const DOCX_MAGIC = Buffer.from([0x50, 0x4b, 0x03, 0x04]); // PK\x03\x04 (zip, base do .docx)

function detectRealMimeType(buffer: Buffer): string | null {
  if (buffer.subarray(0, 4).equals(PDF_MAGIC)) return "application/pdf";
  if (buffer.subarray(0, 4).equals(DOCX_MAGIC)) {
    return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  }
  return null;
}

export interface UploadResumeResult {
  id: string;
  originalFilename: string;
  sizeBytes: number;
  uploadedAt: Date;
  /** Spec 007 (FR-706): o que deu para ler do currículo, para a tela pré-preencher. null se o texto não foi lido. */
  draft: ProfileDraft | null;
}

export async function uploadResume(
  userId: string,
  file: { name: string; type: string; buffer: Buffer },
): Promise<UploadResumeResult> {
  await enforce([LIMITS.resumeUpload(userId)], "Você enviou muitos currículos em pouco tempo.");
  if (file.buffer.byteLength > MAX_RESUME_SIZE_BYTES) {
    throw Errors.payloadTooLarge("O currículo deve ter no máximo 5 MB.");
  }

  const realMimeType = detectRealMimeType(file.buffer);
  if (!realMimeType || !ALLOWED_RESUME_MIME_TYPES.includes(realMimeType as (typeof ALLOWED_RESUME_MIME_TYPES)[number])) {
    throw Errors.unsupportedMediaType("Envie um arquivo PDF ou DOCX válido.");
  }

  const candidate = await prisma.candidate.findUnique({ where: { userId }, select: { id: true } });
  if (!candidate) throw Errors.notFound("Perfil");

  // Conteúdo cifrado antes do upload (R4) — o bucket nunca guarda o arquivo em claro.
  const encryptedContent = Buffer.from(encrypt(file.buffer.toString("base64")), "utf8");
  let storageKey: string;
  try {
    ({ storageKey } = await uploadPrivateObject(candidate.id, encryptedContent, "application/octet-stream"));
  } catch (err) {
    logSafeError("resume-upload", err);
    throw new ApiError(
      503,
      "STORAGE_UNAVAILABLE",
      "Não conseguimos guardar o arquivo agora. Seu perfil continua como estava; tente de novo em alguns minutos.",
    );
  }

  // RN001/FR-032: extrai o texto antes de qualquer exibição a recrutador. Nunca bloqueia o
  // upload — PDF ilegível (ex.: escaneado como imagem) só reduz o sinal do score (R13).
  const extractedText = await extractText(file.buffer, realMimeType);
  const parseStatus = extractedText ? "PARSED" : "FAILED";

  const resume = await prisma.$transaction(async (tx) => {
    // Trava o candidato: dois uploads simultâneos trocam o vigente um de cada vez. Sem isto o
    // segundo não vê o currículo que o primeiro acabou de criar e bate no índice
    // "Resume_current_key" (um vigente por candidato).
    await tx.$queryRaw`SELECT id FROM "Candidate" WHERE id = ${candidate.id} FOR UPDATE`;
    // FR-015: preserva a versão anterior, só move a flag isCurrent.
    await tx.resume.updateMany({ where: { candidateId: candidate.id, isCurrent: true }, data: { isCurrent: false } });

    return tx.resume.create({
      data: {
        candidateId: candidate.id,
        storageKey,
        originalFilename: file.name,
        mimeType: realMimeType,
        sizeBytes: file.buffer.byteLength,
        isCurrent: true,
        extractedText: encryptOrNull(extractedText),
        parseStatus,
      },
    });
  });

  // Gatilho 1 (FR-034): recalcula o match com todas as vagas publicadas. Fire-and-forget —
  // não bloqueia a resposta do upload; falha aqui não derruba a candidatura nem o upload.
  keepAlive(recomputeJobMatchesForCandidate(candidate.id).catch((err) => logSafeError("matching:recompute", err)));

  return {
    id: resume.id,
    originalFilename: resume.originalFilename,
    sizeBytes: resume.sizeBytes,
    uploadedAt: resume.uploadedAt,
    draft: extractedText ? parseResume(extractedText, await publishedJobTechnologies()) : null,
  };
}

/** Tecnologias das vagas publicadas — o parser as reconhece além do catálogo fixo (FR-707). */
async function publishedJobTechnologies(): Promise<string[]> {
  const jobs = await prisma.job.findMany({ where: { status: "PUBLISHED" }, select: { technologies: true } });
  return [...new Set(jobs.flatMap((job) => job.technologies))];
}

/**
 * Remove o currículo do perfil (relato do testador). Toda versão do candidato que nenhuma
 * candidatura usa é apagada (registro e arquivo), a vigente e as antigas. As que estão em
 * candidatura ficam, só deixam de ser a vigente: o recrutador daquela vaga continua vendo o
 * currículo enviado (apagar tudo é a exclusão de conta, LGPD). A compatibilidade é
 * recalculada sem o texto do arquivo.
 */
export async function removeCurrentResume(
  userId: string,
): Promise<{ keptForApplications: boolean; fileDeleted: boolean }> {
  const current = await prisma.resume.findFirst({
    where: { isCurrent: true, candidate: { userId } },
    select: { id: true, candidateId: true },
  });
  if (!current) throw Errors.notFound("Currículo");

  const unused = await prisma.resume.findMany({
    where: { candidateId: current.candidateId, applications: { none: {} } },
    select: { id: true, storageKey: true },
  });
  const deletedKeys: string[] = [];
  let currentDeleted = false;
  for (const resume of unused) {
    try {
      await prisma.resume.delete({ where: { id: resume.id } });
      deletedKeys.push(resume.storageKey);
      if (resume.id === current.id) currentDeleted = true;
    } catch (err) {
      // P2003: candidatura criada agora mesmo com esta versão (Application -> Resume é
      // RESTRICT), ela fica. P2025: outra remoção simultânea já apagou.
      const code = (err as { code?: string }).code;
      if (code === "P2025" && resume.id === current.id) throw Errors.notFound("Currículo");
      if (code !== "P2003" && code !== "P2025") throw err;
    }
  }
  // Só sobram versões em candidatura; nenhuma continua vigente.
  await prisma.resume.updateMany({ where: { candidateId: current.candidateId, isCurrent: true }, data: { isCurrent: false } });

  let fileDeleted = true;
  try {
    await deletePrivateObjects(deletedKeys);
  } catch (err) {
    // Registro já apagado: o objeto cifrado sem registro não é lido por ninguém e a remoção vale.
    logSafeError("resume-remove storage", err);
    fileDeleted = false;
  }

  keepAlive(recomputeJobMatchesForCandidate(current.candidateId).catch(() => {}));
  return { keptForApplications: !currentDeleted, fileDeleted };
}
