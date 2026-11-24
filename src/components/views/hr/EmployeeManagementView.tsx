"use client";

import React, { useMemo, useState } from "react";
import { useLeave } from "@/context/LeaveContext";
import { Employee } from "@/types/leave";
import {
  Card,
  Drawer,
  EmptyState,
  LeaveTypeBadge,
  StatusBadge,
} from "@/components/ui/Primitives";
import { formatDateRange } from "@/utils/leaveUtils";
import { Search, Users } from "lucide-react";

export function EmployeeManagementView() {
  const { employees, requests, getEmployee } = useLeave();
  const [search, setSearch] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return employees;
    return employees.filter((e) =>
      `${e.name} ${e.employeeCode} ${e.department} ${e.designation}`.toLowerCase().includes(q)
    );
  }, [employees, search]);

  const selectedHistory = useMemo(() => {
    if (!selectedEmployee) return [];
    return requests.filter((r) => r.employeeId === selectedEmployee.id);
  }, [selectedEmployee, requests]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-gray-900">
            Employee Management
          </h1>
          <p className="mt-0.5 text-sm text-gray-500">
            Inspect employee leave balances, reporting lines, and individual leave history.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search employees..."
            className="w-full rounded-md border border-gray-300 bg-white pl-9 pr-3 py-2 text-xs text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>
      </div>

      <Card className="overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState
            icon={<Users className="h-5 w-5" />}
            title="No employees found"
            description="Try a different name, ID, or department."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50/70 text-xs font-medium text-gray-500">
                <tr>
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Reporting Manager</th>
                  <th className="px-4 py-3 text-right">Casual</th>
                  <th className="px-4 py-3 text-right">Sick</th>
                  <th className="px-4 py-3 text-right">Earned</th>
                  <th className="px-4 py-3 text-right">Unpaid Used</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((emp) => {
                  const mgr = getEmployee(emp.managerId);
                  return (
                    <tr
                      key={emp.id}
                      onClick={() => setSelectedEmployee(emp)}
                      className="hover:bg-gray-50 transition-colors cursor-pointer"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${emp.avatarColor}`}
                          >
                            {emp.avatarInitials}
                          </div>
                          <div>
                            <p className="text-xs font-medium text-gray-900">{emp.name}</p>
                            <p className="text-[11px] text-gray-500">
                              {emp.designation} · <span className="font-mono">{emp.employeeCode}</span>
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600">{emp.department}</td>
                      <td className="px-4 py-3 text-xs text-gray-600">{mgr?.name ?? "—"}</td>
                      <td className="px-4 py-3 text-right text-xs font-medium text-gray-900 tabular-nums">
                        {emp.balances.casual}d
                      </td>
                      <td className="px-4 py-3 text-right text-xs font-medium text-gray-900 tabular-nums">
                        {emp.balances.sick}d
                      </td>
                      <td className="px-4 py-3 text-right text-xs font-medium text-gray-900 tabular-nums">
                        {emp.balances.earned}d
                      </td>
                      <td className="px-4 py-3 text-right text-xs text-gray-500 tabular-nums">
                        {emp.balances.unpaidUsed}d
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Employee Detail Drawer */}
      <Drawer
        open={Boolean(selectedEmployee)}
        onClose={() => setSelectedEmployee(null)}
        title={selectedEmployee?.name ?? ""}
        subtitle={
          selectedEmployee
            ? `${selectedEmployee.designation} · ${selectedEmployee.department} · ${selectedEmployee.employeeCode}`
            : undefined
        }
      >
        {selectedEmployee && (
          <div className="space-y-5">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                <p className="text-[11px] text-gray-500">Casual</p>
                <p className="mt-1 text-lg font-semibold text-gray-900 tabular-nums">
                  {selectedEmployee.balances.casual}d
                </p>
              </div>
              <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                <p className="text-[11px] text-gray-500">Sick</p>
                <p className="mt-1 text-lg font-semibold text-gray-900 tabular-nums">
                  {selectedEmployee.balances.sick}d
                </p>
              </div>
              <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                <p className="text-[11px] text-gray-500">Earned</p>
                <p className="mt-1 text-lg font-semibold text-gray-900 tabular-nums">
                  {selectedEmployee.balances.earned}d
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">
                Leave History ({selectedHistory.length})
              </h3>
              {selectedHistory.length === 0 ? (
                <p className="text-xs text-gray-500">No leave requests recorded.</p>
              ) : (
                <div className="space-y-2.5">
                  {selectedHistory.map((req) => (
                    <div
                      key={req.id}
                      className="rounded-lg border border-gray-200 p-3 text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <LeaveTypeBadge type={req.leaveType} />
                        <StatusBadge status={req.status} />
                      </div>
                      <p className="font-medium text-gray-900">
                        {formatDateRange(req.startDate, req.endDate)} ({req.totalDays}d)
                      </p>
                      <p className="text-gray-600">{req.reason}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
