"use client";

import React, { useMemo, useState } from "react";
import { useLeave } from "@/context/LeaveContext";
import { LeaveRequest, LeaveStatus } from "@/types/leave";
import { RequestDetailDrawer } from "@/components/leave/RequestDetailDrawer";
import {
  Button,
  Card,
  EmptyState,
  LeaveTypeBadge,
  StatusBadge,
} from "@/components/ui/Primitives";
import { formatDateRange } from "@/utils/leaveUtils";
import { ClipboardList, Eye, FilePlus2 } from "lucide-react";

const STATUS_FILTERS: Array<{ id: "all" | LeaveStatus; label: string }> = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Rejected" },
  { id: "recalled", label: "Recalled" },
  { id: "cancelled", label: "Cancelled" },
];

export function MyApplicationsView({ onApplyClick }: { onApplyClick?: () => void }) {
  const { currentUser, requests, getEmployee, setActiveTab } = useLeave();
  const [statusFilter, setStatusFilter] = useState<"all" | LeaveStatus>("all");
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);

  const myRequests = useMemo(() => {
    return requests.filter(
      (r) =>
        r.employeeId === currentUser.id &&
        (statusFilter === "all" || r.status === statusFilter)
    );
  }, [requests, currentUser.id, statusFilter]);

  const handleApply = () => {
    if (onApplyClick) onApplyClick();
    else setActiveTab("apply");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-gray-900">My Applications</h1>
          <p className="mt-0.5 text-sm text-gray-500">
            Track status, view approver feedback, recall pending requests, or cancel approved leave.
          </p>
        </div>
        <Button size="sm" onClick={handleApply}>
          <FilePlus2 className="h-3.5 w-3.5" />
          Apply for Leave
        </Button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setStatusFilter(f.id)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              statusFilter === f.id
                ? "bg-indigo-600 text-white"
                : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <Card className="overflow-hidden">
        {myRequests.length === 0 ? (
          <EmptyState
            icon={<ClipboardList className="h-5 w-5" />}
            title="No matching applications"
            description="No leave applications found for the selected filter."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50/70 text-xs font-medium text-gray-500">
                <tr>
                  <th className="px-4 py-3">Request ID</th>
                  <th className="px-4 py-3">Leave Type</th>
                  <th className="px-4 py-3">Dates</th>
                  <th className="px-4 py-3">Days</th>
                  <th className="px-4 py-3">Approver</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {myRequests.map((req) => {
                  const approver = getEmployee(req.approverId);
                  return (
                    <tr
                      key={req.id}
                      onClick={() => setSelectedRequest(req)}
                      className="hover:bg-gray-50 transition-colors cursor-pointer"
                    >
                      <td className="px-4 py-3 font-mono text-xs text-gray-600">{req.id}</td>
                      <td className="px-4 py-3">
                        <LeaveTypeBadge type={req.leaveType} />
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-gray-900">
                        {formatDateRange(req.startDate, req.endDate)}
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-gray-700 tabular-nums">
                        {req.totalDays}d
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600">
                        {approver?.name ?? "HR Admin"}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={req.status} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedRequest(req);
                          }}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <RequestDetailDrawer request={selectedRequest} onClose={() => setSelectedRequest(null)} />
    </div>
  );
}
