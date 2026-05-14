import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const managerForbidden = /^\/reports(\/|$)/;

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api") || pathname.startsWith("/_next")) {
    return NextResponse.next();
  }

  if (pathname === "/") {
    const role = request.cookies.get("emp_role")?.value;
    const target = role ? "/dashboard" : "/login";
    return NextResponse.redirect(new URL(target, request.url));
  }

  if (pathname.startsWith("/login")) {
    const role = request.cookies.get("emp_role")?.value;
    if (role) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next();
  }

  const role = request.cookies.get("emp_role")?.value;
  if (!role) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", pathname);
    return NextResponse.redirect(login);
  }

  if (role === "manager" && managerForbidden.test(pathname)) {
    const dash = new URL("/dashboard", request.url);
    dash.searchParams.set("notice", "forbidden");
    return NextResponse.redirect(dash);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
