"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { TopBar } from "@/presentation/components/layout/top-bar";
import { authService } from "@/infrastructure/api/services/auth.service";
import { useAppStore } from "@/store/use-app-store";

type FormState = {
  email: string;
  password: string;
  name: string;
};

const initial: FormState = {
  email: "",
  password: "",
  name: "",
};

export default function NewManagerPage() {
  const router = useRouter();
  const role = useAppStore((s) => s.user?.role);
  const canCreate = role === "admin";

  const [form, setForm] = useState<FormState>(initial);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canCreate) return;

    if (!form.email || !form.password || !form.name) {
      toast.error("Please fill the required fields.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await authService.createManager({
        email: form.email,
        password: form.password,
        name: form.name,
      });

      if (!res.success) {
        throw new Error(res.message || "Manager creation failed");
      }

      toast.success(res.message || "Manager created");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to create manager");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <TopBar title="Create manager" subtitle="Admins can create manager accounts (roleId is always 2)." />

      <section className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        {!canCreate ? (
          <div className="text-sm text-zinc-600 dark:text-zinc-300">
            Only admins can create managers.
          </div>
        ) : (
          <form onSubmit={(e) => void onSubmit(e)} className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Name *">
                <input
                  value={form.name}
                  onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
                  placeholder="Manager One"
                  autoComplete="name"
                />
              </Field>

              <Field label="Email *">
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
                  placeholder="manager1@company.com"
                  autoComplete="email"
                />
              </Field>

              <Field label="Password *">
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm((s) => ({ ...s, password: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
                  placeholder="Manager@123"
                  autoComplete="new-password"
                />
              </Field>
            </div>

            <div className="flex flex-col gap-3 border-t border-zinc-100 pt-4 dark:border-zinc-800 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={() => router.back()}
                className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-900"
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={submitting}
              >
                {submitting ? "Creating…" : "Create manager"}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
      {label}
      {children}
    </label>
  );
}

