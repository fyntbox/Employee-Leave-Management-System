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
import { ClipboardList, Search } from "lucide-react";

export function AllApplicationsView() {
  const { currentUser, employees, requests, getEmployee } = useLeave();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | LeaveStatus>("all");
  const [deptFilter, setDeptFilter] = useState("all");
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);

  const departments = useMemo(
    () => Array.from(new Set(employees.map((e) => e.department))),
    [employees]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return requests.filter((req) => {
      const emp = getEmployee(req.employeeId);
      if (statusFilter !== "all" && req.status !== statusFilter) return false;
      if (deptFilter !== "all" && emp?.department !== deptFilter) return false;
      if (q) {
        const hay = `${req.id} ${emp?.name ?? ""} ${emp?.employeeCode ?? ""} ${req.reason}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [requests, statusFilter, deptFilter, search, getEmployee]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-gray-900">
          Organization Leave Applications
        </h1>
        <p className="mt-0.5 text-sm text-gray-500">
          Monitor all employee leave requests across the company. You can approve or reject requests
          assigned to HR.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by employee, ID, or reason..."
            className="w-full rounded-md border border-gray-300 bg-white pl-9 pr-3 py-2 text-xs text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="rounded-md border border-gray-300 bg-white px-3 py-2 text-xs text-gray-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="all">All Departments</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "all" | LeaveStatus)}
            className="rounded-md border border-gray-300 bg-white px-3 py-2 text-xs text-gray-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="recalled">Recalled</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <Card className="overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState
            icon={<ClipboardList className="h-5 w-5" />}
            title="No applications found"
            description="Try adjusting your search or filter criteria."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50/70 text-xs font-medium text-gray-500">
                <tr>
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Dates</th>
                  <th className="px-4 py-3">Days</th>
                  <th className="px-4 py-3">Approver</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((req) => {
                  const emp = getEmployee(req.employeeId);
                  const approver = getEmployee(req.approverId);
                  const canApprove = req.approverId === currentUser.id && req.status === "pending";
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
                            <p className="text-[11px] text-gray-500 font-mono">{emp?.employeeCode}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600">{emp?.department}</td>
                      <td className="px-4 py-3">
                        <LeaveTypeBadge type={req.leaveType} />
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-gray-900 whitespace-nowrap">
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
                          variant={canApprove ? "primary" : "ghost"}
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedRequest(req);
                          }}
                        >
                          {canApprove ? "Review" : "View"}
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
