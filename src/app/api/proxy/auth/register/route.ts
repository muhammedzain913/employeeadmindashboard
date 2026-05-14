import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function getUpstreamOrigin() {
  return (
    process.env.API_BASE_URL?.replace(/\/$/, "") ??
    process.env.NEXT_PUBLIC_API_DATA_BASE_URL?.replace(/\/$/, "") ??
    process.env.NEXT_PUBLIC_AUTH_API_BASE_URL?.replace(/\/$/, "") ??
    process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ??
    "http://localhost:3000"
  );
}

export async function POST(request: Request) {
  const upstream = new URL("/api/auth/register", getUpstreamOrigin());

  const auth = request.headers.get("authorization") ?? request.headers.get("Authorization");
  if (!auth) {
    return NextResponse.json({ success: false, message: "Missing Authorization header" }, { status: 401 });
  }

  const json = await request.json().catch(() => null);

  const res = await fetch(upstream, {
    method: "POST",
    headers: {
      Authorization: auth,
      "Content-Type": "application/json",
    },
    body: json == null ? undefined : JSON.stringify(json),
    cache: "no-store",
  });

  const text = await res.text();
  return new NextResponse(text, {
    status: res.status,
    headers: { "Content-Type": res.headers.get("content-type") ?? "application/json" },
  });
}

