import { NextResponse } from "next/server";
import { seedActivities } from "@/app/api/v1/_lib/demo-data";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limit = Number(searchParams.get("limit") ?? "8");
  return NextResponse.json({ items: seedActivities.slice(0, Math.max(1, Math.min(limit, 20))) });
}
