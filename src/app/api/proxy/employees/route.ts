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

async function forwardUpstream(request: Request, init: { method: "GET" | "POST"; body?: unknown }) {
  const url = new URL(request.url);
  const upstream = new URL("/api/employees", getUpstreamOrigin());
  upstream.search = url.search;

  const auth = request.headers.get("authorization") ?? request.headers.get("Authorization");
  if (!auth) {
    return NextResponse.json({ success: false, message: "Missing Authorization header" }, { status: 401 });
  }

  const res = await fetch(upstream, {
    method: init.method,
    headers: {
      Authorization: auth,
      "Content-Type": "application/json",
    },
    body: init.body == null ? undefined : JSON.stringify(init.body),
    cache: "no-store",
  });

  const text = await res.text();
  return new NextResponse(text, {
    status: res.status,
    headers: { "Content-Type": res.headers.get("content-type") ?? "application/json" },
  });
}

export async function GET(request: Request) {
  return forwardUpstream(request, { method: "GET" });
}

export async function POST(request: Request) {
  const json = await request.json().catch(() => null);
  return forwardUpstream(request, { method: "POST", body: json });
}

