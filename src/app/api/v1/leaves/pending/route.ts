import { NextResponse } from "next/server";
import { pendingLeaves } from "@/app/api/v1/_lib/demo-data";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ items: [...pendingLeaves] });
}
