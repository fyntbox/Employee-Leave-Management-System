"use client";

import React, { useMemo, useState } from "react";
import { useLeave } from "@/context/LeaveContext";
import { LeaveType } from "@/types/leave";
import { Button, Card, EmptyState, LeaveTypeBadge, StatusBadge } from "@/components/ui/Primitives";
import { exportLeaveRecordsCSV, formatDateRange } from "@/utils/leaveUtils";
import { BookOpenCheck, Download } from "lucide-react";

export function LeaveRecordsView() {
  const { employees, requests, getEmployee } = useLeave();
  const [typeFilter, setTypeFilter] = useState<"all" | LeaveType>("all");

  const filtered = useMemo(() => {
    if (typeFilter === "all") return requests;
    return requests.filter((r) => r.leaveType === typeFilter);
  }, [requests, typeFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-gray-900">Leave Records</h1>
          <p className="mt-0.5 text-sm text-gray-500">
            Complete audit ledger of all leave applications across the organization.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as "all" | LeaveType)}
            className="rounded-md border border-gray-300 bg-white px-3 py-2 text-xs text-gray-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="all">All Leave Types</option>
            <option value="casual">Casual Leave</option>
            <option value="sick">Sick Leave</option>
            <option value="earned">Earned Leave</option>
            <option value="unpaid">Unpaid Leave</option>
          </select>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => exportLeaveRecordsCSV(filtered, employees)}
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState
            icon={<BookOpenCheck className="h-5 w-5" />}
            title="No leave records"
            description="No leave records match the selected leave type."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50/70 text-xs font-medium text-gray-500">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Dates</th>
                  <th className="px-4 py-3">Days</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Approver Comment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((req) => {
                  const emp = getEmployee(req.employeeId);
                  return (
                    <tr key={req.id} className="hover:bg-gray-50/60">
                      <td className="px-4 py-3 font-mono text-xs text-gray-500">{req.id}</td>
                      <td className="px-4 py-3 text-xs font-medium text-gray-900">{emp?.name}</td>
                      <td className="px-4 py-3 text-xs text-gray-500">{emp?.department}</td>
                      <td className="px-4 py-3">
                        <LeaveTypeBadge type={req.leaveType} />
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-700 whitespace-nowrap">
                        {formatDateRange(req.startDate, req.endDate)}
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-gray-700 tabular-nums">
                        {req.totalDays}d
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={req.status} />
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500 max-w-xs truncate">
                        {req.approverComment ?? "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
