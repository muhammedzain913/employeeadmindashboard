import { NextResponse } from "next/server";
import { pendingLeaves, seedActivities } from "@/app/api/v1/_lib/demo-data";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  const body = (await request.json()) as { action?: string; remarks?: string };
  const action = body.action === "reject" ? "reject" : "approve";

  const idx = pendingLeaves.findIndex((l) => l.id === id);
  if (idx < 0) {
    return NextResponse.json({ message: "Leave request not found" }, { status: 404 });
  }

  const [removed] = pendingLeaves.splice(idx, 1);
  seedActivities.unshift({
    id: `a-${Date.now()}`,
    at: new Date().toISOString(),
    actor: "You",
    action: action === "approve" ? "approved leave" : "rejected leave",
    target: removed.employeeName,
  });

  return NextResponse.json({ ok: true });
}
