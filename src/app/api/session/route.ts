import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const WEEK = 60 * 60 * 24 * 7;

export async function POST(request: Request) {
  const body = (await request.json()) as {
    role?: string;
    displayName?: string;
    email?: string;
  };

  const role = body.role === "admin" || body.role === "manager" ? body.role : null;
  if (!role) {
    return NextResponse.json({ message: "Invalid role" }, { status: 400 });
  }

  const cookieStore = await cookies();
  cookieStore.set("emp_role", role, { path: "/", maxAge: WEEK, sameSite: "lax" });
  cookieStore.set("emp_name", body.displayName?.trim() || "User", {
    path: "/",
    maxAge: WEEK,
    sameSite: "lax",
  });
  if (body.email) {
    cookieStore.set("emp_email", body.email.trim(), { path: "/", maxAge: WEEK, sameSite: "lax" });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.set("emp_role", "", { path: "/", maxAge: 0 });
  cookieStore.set("emp_name", "", { path: "/", maxAge: 0 });
  cookieStore.set("emp_email", "", { path: "/", maxAge: 0 });
  return NextResponse.json({ ok: true });
}
