import { NextResponse } from "next/server";
import { requireRole } from "@/server/auth/session";
import { getApplicationDetail } from "@/server/applications/detail";
import { toErrorResponse } from "@/lib/errors";

// Não corrige nada sozinha, mas consultar retoma correção parada (resumeIfStale), que roda em
// segundo plano (keepAlive) até o fim da função: 300s é o teto do Hobby com Fluid compute.
export const maxDuration = 300;

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireRole(["RECRUITER", "ADMIN"]);
    const { id } = await params;
    const detail = await getApplicationDetail(id);
    return NextResponse.json(detail);
  } catch (err) {
    return toErrorResponse(err);
  }
}
