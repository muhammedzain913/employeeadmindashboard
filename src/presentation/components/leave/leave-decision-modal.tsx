"use client";

import { useState } from "react";
import { toast } from "sonner";
import type { LeaveRequest } from "@/domain/models/leave";
import { cn } from "@/lib/utils";

interface LeaveDecisionModalProps {
  open: boolean;
  request: LeaveRequest | null;
  action: "approve" | "reject";
  onClose: () => void;
  onSubmit: (payload: { remarks: string }) => Promise<void>;
}

export function LeaveDecisionModal(props: LeaveDecisionModalProps) {
  if (!props.open || !props.request) return null;
  const { request } = props;
  return (
    <LeaveDecisionModalInner
      key={`${request.id}-${props.action}`}
      request={request}
      action={props.action}
      onClose={props.onClose}
      onSubmit={props.onSubmit}
    />
  );
}

function LeaveDecisionModalInner({
  request,
  action,
  onClose,
  onSubmit,
}: Omit<LeaveDecisionModalProps, "open"> & { request: LeaveRequest }) {
  const [remarks, setRemarks] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const title = action === "approve" ? "Approve leave" : "Reject leave";

  async function handleSubmit() {
    if (action === "reject" && remarks.trim().length < 3) {
      toast.error("Please provide remarks (at least 3 characters) for a rejection.");
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit({ remarks: remarks.trim() });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6">
      <div
        className="absolute inset-0"
        aria-hidden
        onClick={() => {
          if (!submitting) onClose();
        }}
      />
      <div className="relative w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-indigo-500">{title}</p>
            <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">{request.employeeName}</h2>
            <p className="text-sm text-zinc-500">
              {request.type} leave · {request.startDate} → {request.endDate}
            </p>
          </div>
          <button
            type="button"
            className="rounded-lg border border-zinc-200 px-2 py-1 text-sm text-zinc-500 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
            onClick={() => {
              if (!submitting) onClose();
            }}
          >
            Close
          </button>
        </div>

        <div className="mt-4 rounded-xl bg-zinc-50 p-3 text-sm text-zinc-700 dark:bg-zinc-900/60 dark:text-zinc-200">
          <p className="font-semibold text-zinc-900 dark:text-zinc-50">Employee note</p>
          <p className="mt-1">{request.reason}</p>
        </div>

        <label className="mt-4 block text-sm font-medium text-zinc-800 dark:text-zinc-100">
          Remarks {action === "reject" ? "(required)" : "(optional)"}
          <textarea
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            rows={4}
            className="mt-2 w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm text-zinc-900 shadow-inner outline-none focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
            placeholder={
              action === "reject"
                ? "Share the policy or context behind this rejection."
                : "Optional context for the employee file."
            }
          />
        </label>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={submitting}
            onClick={() => {
              if (!submitting) onClose();
            }}
            className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-900"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmit}
            className={cn(
              "rounded-lg px-4 py-2 text-sm font-semibold text-white shadow-sm disabled:opacity-60",
              action === "approve" ? "bg-emerald-600 hover:bg-emerald-500" : "bg-rose-600 hover:bg-rose-500",
            )}
          >
            {submitting ? "Saving..." : action === "approve" ? "Confirm approval" : "Confirm rejection"}
          </button>
        </div>
      </div>
    </div>
  );
}
