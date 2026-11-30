import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/server/auth/session";
import { runVisibleTests } from "@/server/code-test/session";
import { saveDraftSchema } from "@/lib/validation/challenges";
import { toErrorResponse, Errors } from "@/lib/errors";

// Executa os casos visíveis no sandbox. Fica abaixo de RUN_LOCK_MS (code-test/session.ts):
// enquanto a função pode estar viva, a trava "uma execução por vez" vale.
export const maxDuration = 120;

// Executa contra os casos visíveis (US2.5–2.7).
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireRole(["CANDIDATE"]);
    const { id } = await params;
    const parsed = saveDraftSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return toErrorResponse(Errors.validation(parsed.error.issues[0]?.message ?? "Dados inválidos."));
    }
    return NextResponse.json(await runVisibleTests(user.id, id, parsed.data));
  } catch (err) {
    return toErrorResponse(err);
  }
}
