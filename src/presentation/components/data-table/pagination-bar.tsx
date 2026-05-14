"use client";

import { cn } from "@/lib/utils";

interface PaginationBarProps {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
}

export function PaginationBar({
  page,
  pageSize,
  total,
  onPageChange,
  isLoading,
}: PaginationBarProps) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);

  return (
    <div className="flex flex-col gap-3 border-t border-zinc-100 px-4 py-3 text-sm text-zinc-600 dark:border-zinc-800 dark:text-zinc-300 sm:flex-row sm:items-center sm:justify-between">
      <p>
        Showing <span className="font-medium text-zinc-900 dark:text-zinc-50">{from}</span>–
        <span className="font-medium text-zinc-900 dark:text-zinc-50">{to}</span> of{" "}
        <span className="font-medium text-zinc-900 dark:text-zinc-50">{total}</span>
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page <= 1 || isLoading}
          onClick={() => onPageChange(page - 1)}
          className={cn(
            "rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:hover:bg-zinc-900",
          )}
        >
          Previous
        </button>
        <span className="text-xs text-zinc-500">
          Page {page} / {pageCount}
        </span>
        <button
          type="button"
          disabled={page >= pageCount || isLoading}
          onClick={() => onPageChange(page + 1)}
          className={cn(
            "rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:hover:bg-zinc-900",
          )}
        >
          Next
        </button>
      </div>
    </div>
  );
}
