import { NextResponse } from "next/server";
import { requireRole } from "@/server/auth/session";
import { setJobArchived } from "@/server/jobs/builder";
import { toErrorResponse } from "@/lib/errors";

/** POST arquiva a vaga encerrada; DELETE desarquiva. */
async function handle(params: Promise<{ id: string }>, archived: boolean) {
  try {
    await requireRole(["RECRUITER", "ADMIN"]);
    const { id } = await params;
    await setJobArchived(id, archived);
    return NextResponse.json({ id, archived });
  } catch (err) {
    return toErrorResponse(err);
  }
}

export function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(params, true);
}

export function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(params, false);
}
