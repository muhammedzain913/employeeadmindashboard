"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { TopBar } from "@/presentation/components/layout/top-bar";
import { employeesService } from "@/infrastructure/api/services/employees.service";
import { useAppStore } from "@/store/use-app-store";

type FormState = {
  email: string;
  password: string;
  name: string;
  employeeCode: string;
  phone: string;
  department: string;
  jobTitle: string;
  hireDate: string; // yyyy-mm-dd
};

const initial: FormState = {
  email: "",
  password: "",
  name: "",
  employeeCode: "",
  phone: "",
  department: "",
  jobTitle: "",
  hireDate: "",
};

export default function NewEmployeePage() {
  const router = useRouter();
  const role = useAppStore((s) => s.user?.role);
  const canCreate = role === "admin" || role === "manager";

  const [form, setForm] = useState<FormState>(initial);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canCreate) return;

    if (!form.email || !form.password || !form.name || !form.employeeCode) {
      toast.error("Please fill the required fields.");
      return;
    }

    setSubmitting(true);
    try {
      const hireDateIso = form.hireDate ? new Date(`${form.hireDate}T00:00:00.000Z`).toISOString() : undefined;

      const res = await employeesService.create({
        email: form.email.trim(),
        password: form.password,
        name: form.name.trim(),
        roleId: 3,
        employeeCode: form.employeeCode.trim(),
        phone: form.phone.trim() || undefined,
        department: form.department.trim() || undefined,
        jobTitle: form.jobTitle.trim() || undefined,
        hireDate: hireDateIso,
      });

      if (!res.success) {
        throw new Error(res.message || "Employee creation failed");
      }

      toast.success(res.message || "Employee created");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to create employee");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <TopBar title="Create employee" subtitle="Add a new employee account and profile details." />

      <section className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        {!canCreate ? (
          <div className="text-sm text-zinc-600 dark:text-zinc-300">
            You don’t have permission to create employees.
          </div>
        ) : (
          <form onSubmit={(e) => void onSubmit(e)} className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Name *">
                <input
                  value={form.name}
                  onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
                  placeholder="New Employee"
                  autoComplete="name"
                />
              </Field>

              <Field label="Email *">
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
                  placeholder="new.employee@example.com"
                  autoComplete="email"
                />
              </Field>

              <Field label="Temporary password *">
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm((s) => ({ ...s, password: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
                  placeholder="TempPassword123!"
                  autoComplete="new-password"
                />
              </Field>

              <Field label="Employee code *">
                <input
                  value={form.employeeCode}
                  onChange={(e) => setForm((s) => ({ ...s, employeeCode: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
                  placeholder="EMP-1001"
                />
              </Field>

              <Field label="Phone">
                <input
                  value={form.phone}
                  onChange={(e) => setForm((s) => ({ ...s, phone: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
                  placeholder="+1-555-0100"
                  autoComplete="tel"
                />
              </Field>

              <Field label="Department">
                <input
                  value={form.department}
                  onChange={(e) => setForm((s) => ({ ...s, department: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
                  placeholder="Engineering"
                />
              </Field>

              <Field label="Job title">
                <input
                  value={form.jobTitle}
                  onChange={(e) => setForm((s) => ({ ...s, jobTitle: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
                  placeholder="Software Engineer"
                />
              </Field>

              <Field label="Hire date">
                <input
                  type="date"
                  value={form.hireDate}
                  onChange={(e) => setForm((s) => ({ ...s, hireDate: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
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
                {submitting ? "Creating…" : "Create employee"}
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

