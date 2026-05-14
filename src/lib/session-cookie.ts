import type { AuthUser } from "@/domain/models/user";

/** Sets Next.js session cookies so middleware can enforce routes by role. */
export async function syncSessionCookie(user: AuthUser) {
  await fetch("/api/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      role: user.role,
      displayName: user.displayName,
      email: user.email,
    }),
    credentials: "include",
  });
}

export async function clearSessionCookie() {
  await fetch("/api/session", { method: "DELETE", credentials: "include" });
}
