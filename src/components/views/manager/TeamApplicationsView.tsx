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
import { findTeamConflicts, formatDateRange } from "@/utils/leaveUtils";
import { AlertTriangle, UserCheck } from "lucide-react";

export function TeamApplicationsView() {
  const { currentUser, employees, requests, getEmployee } = useLeave();
  const [statusFilter, setStatusFilter] = useState<"all" | LeaveStatus>("all");
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);

  const reportIds = useMemo(
    () => new Set(employees.filter((e) => e.managerId === currentUser.id).map((e) => e.id)),
    [employees, currentUser.id]
  );

  const teamRequests = useMemo(() => {
    return requests.filter(
      (r) =>
        reportIds.has(r.employeeId) && (statusFilter === "all" || r.status === statusFilter)
    );
  }, [requests, reportIds, statusFilter]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-gray-900">Team Applications</h1>
        <p className="mt-0.5 text-sm text-gray-500">
          Review, approve, or reject leave requests from your direct reports. Team overlap warnings
          are highlighted automatically.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-1.5">
        {(["all", "pending", "approved", "rejected", "recalled", "cancelled"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer ${
              statusFilter === s
                ? "bg-indigo-600 text-white"
                : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <Card className="overflow-hidden">
        {teamRequests.length === 0 ? (
          <EmptyState
            icon={<UserCheck className="h-5 w-5" />}
            title="No team applications"
            description="No leave requests from your direct reports match this filter."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50/70 text-xs font-medium text-gray-500">
                <tr>
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Leave Type</th>
                  <th className="px-4 py-3">Dates</th>
                  <th className="px-4 py-3">Days</th>
                  <th className="px-4 py-3">Conflicts</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {teamRequests.map((req) => {
                  const emp = getEmployee(req.employeeId);
                  const conflicts = emp
                    ? findTeamConflicts(emp, req.startDate, req.endDate, requests, employees, req.id)
                    : [];
                  return (
                    <tr
                      key={req.id}
                      onClick={() => setSelectedRequest(req)}
                      className="hover:bg-gray-50 transition-colors cursor-pointer"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                              emp?.avatarColor ?? "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {emp?.avatarInitials}
                          </div>
                          <div>
                            <p className="text-xs font-medium text-gray-900">{emp?.name}</p>
                            <p className="text-[11px] text-gray-500">{emp?.designation}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <LeaveTypeBadge type={req.leaveType} />
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-gray-900 whitespace-nowrap">
                        {formatDateRange(req.startDate, req.endDate)}
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-gray-700 tabular-nums">
                        {req.totalDays}d
                      </td>
                      <td className="px-4 py-3">
                        {conflicts.length > 0 ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-medium text-amber-700">
                            <AlertTriangle className="h-3 w-3" />
                            {conflicts.length} overlap
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400">None</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={req.status} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant={req.status === "pending" ? "primary" : "ghost"}
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedRequest(req);
                          }}
                        >
                          {req.status === "pending" ? "Review" : "View"}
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
