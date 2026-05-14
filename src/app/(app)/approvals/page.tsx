"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import type { LeaveRequest } from "@/domain/models/leave";
import { leaveService } from "@/infrastructure/api/services/leave.service";
import { DataTable, type DataTableColumn } from "@/presentation/components/data-table/data-table";
import { PaginationBar } from "@/presentation/components/data-table/pagination-bar";
import { TopBar } from "@/presentation/components/layout/top-bar";
import { LeaveDecisionModal } from "@/presentation/components/leave/leave-decision-modal";
import { useAppStore } from "@/store/use-app-store";

export default function ApprovalsPage() {
  const [rows, setRows] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [active, setActive] = useState<LeaveRequest | null>(null);
  const [action, setAction] = useState<"approve" | "reject">("approve");

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = await leaveService.listPending({ page, limit });
      setRows(res.items);
      setTotal(res.total);
      useAppStore.getState().setPendingLeaveCount(res.total);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to load requests");
    } finally {
      setLoading(false);
    }
  }, [page, limit]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      void refresh();
    }, 0);
    return () => window.clearTimeout(t);
  }, [refresh]);

  const columns: DataTableColumn<LeaveRequest>[] = useMemo(
    () => [
      { id: "employee", header: "Employee", cell: (r) => r.employeeName },
      { id: "empId", header: "Employee ID", cell: (r) => r.employeeId },
      { id: "type", header: "Type", cell: (r) => r.type },
      {
        id: "window",
        header: "Dates",
        cell: (r) => (
          <span className="whitespace-nowrap text-sm">
            {r.startDate} → {r.endDate}
          </span>
        ),
      },
      { id: "days", header: "Days", cell: (r) => r.days },
      { id: "reason", header: "Reason", cell: (r) => <span className="line-clamp-2 max-w-xs">{r.reason}</span> },
      {
        id: "actions",
        header: "Actions",
        className: "w-48",
        cell: (r) => (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
              onClick={() => {
                setActive(r);
                setAction("approve");
                setModalOpen(true);
              }}
            >
              Approve
            </button>
            <button
              type="button"
              className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500"
              onClick={() => {
                setActive(r);
                setAction("reject");
                setModalOpen(true);
              }}
            >
              Reject
            </button>
          </div>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      <TopBar
        title="Leave approvals"
        subtitle="Review pending requests with auditable remarks."
      />

      <DataTable
        columns={columns}
        data={rows}
        getRowId={(r) => r.id}
        isLoading={loading}
        emptyLabel="No pending leave requests. Great work staying on top of the queue."
        footer={
          <PaginationBar
            page={page}
            pageSize={limit}
            total={total}
            onPageChange={setPage}
            isLoading={loading}
          />
        }
      />

      <LeaveDecisionModal
        open={modalOpen}
        request={active}
        action={action}
        onClose={() => {
          setModalOpen(false);
          setActive(null);
        }}
        onSubmit={async ({ remarks }) => {
          if (!active) return;
          try {
            await leaveService.decide(active.id, { action, remarks });
            toast.success(action === "approve" ? "Leave approved" : "Leave rejected");
            setModalOpen(false);
            setActive(null);
            await refresh();
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Action failed");
          }
        }}
      />
    </div>
  );
}
