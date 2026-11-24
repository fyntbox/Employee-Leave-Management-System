"use client";

import React, { useMemo, useState } from "react";
import { useLeave } from "@/context/LeaveContext";
import { LeaveRequest } from "@/types/leave";
import { RequestDetailDrawer } from "@/components/leave/RequestDetailDrawer";
import {
  Button,
  Card,
  EmptyState,
  LeaveTypeBadge,
  StatusBadge,
} from "@/components/ui/Primitives";
import { formatDateRange } from "@/utils/leaveUtils";
import {
  ArrowRight,
  CalendarOff,
  CheckCircle2,
  Clock,
  Users,
  XCircle,
} from "lucide-react";

export function HRDashboard() {
  const { currentUser, employees, requests, getEmployee, setActiveTab } = useLeave();
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);

  const stats = useMemo(() => {
    const pending = requests.filter((r) => r.status === "pending").length;
    const approved = requests.filter((r) => r.status === "approved").length;
    const rejected = requests.filter((r) => r.status === "rejected").length;
    const onLeaveToday = requests.filter(
      (r) => r.status === "approved" && r.startDate <= "2026-11-24" && r.endDate >= "2026-11-24"
    );
    return { pending, approved, rejected, onLeaveToday };
  }, [requests]);

  const assignedToMePending = useMemo(
    () => requests.filter((r) => r.approverId === currentUser.id && r.status === "pending"),
    [requests, currentUser.id]
  );

  // Department leave breakdown
  const deptBreakdown = useMemo(() => {
    const map = new Map<string, { dept: string; headcount: number; activeLeave: number; pending: number }>();
    for (const emp of employees) {
      if (!map.has(emp.department)) {
        map.set(emp.department, { dept: emp.department, headcount: 0, activeLeave: 0, pending: 0 });
      }
      map.get(emp.department)!.headcount++;
    }
    for (const req of requests) {
      const emp = getEmployee(req.employeeId);
      if (!emp) continue;
      const entry = map.get(emp.department);
      if (!entry) continue;
      if (req.status === "pending") entry.pending++;
      if (req.status === "approved" && req.startDate <= "2026-11-24" && req.endDate >= "2026-11-24") {
        entry.activeLeave++;
      }
    }
    return Array.from(map.values());
  }, [employees, requests, getEmployee]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-gray-900">
            HR Overview Dashboard
          </h1>
          <p className="mt-0.5 text-sm text-gray-500">
            Organization-wide leave activity across {employees.length} employees
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => setActiveTab("employees")}>
            <Users className="h-3.5 w-3.5" />
            Employees
          </Button>
          <Button size="sm" onClick={() => setActiveTab("all-applications")}>
            All Applications
          </Button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Pending Approvals (Org)"
          value={stats.pending}
          sub={`${assignedToMePending.length} assigned to you`}
          icon={<Clock className="h-4 w-4 text-amber-600" />}
          bg="bg-amber-50"
        />
        <MetricCard
          label="On Leave Today"
          value={stats.onLeaveToday.length}
          sub="Nov 24, 2026"
          icon={<CalendarOff className="h-4 w-4 text-indigo-600" />}
          bg="bg-indigo-50"
        />
        <MetricCard
          label="Approved Applications"
          value={stats.approved}
          sub="Active & historical"
          icon={<CheckCircle2 className="h-4 w-4 text-emerald-600" />}
          bg="bg-emerald-50"
        />
        <MetricCard
          label="Rejected Applications"
          value={stats.rejected}
          sub="With approver feedback"
          icon={<XCircle className="h-4 w-4 text-rose-600" />}
          bg="bg-rose-50"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Pending Assigned to HR */}
        <Card className="lg:col-span-2 overflow-hidden">
          <div className="flex items-center justify-between border-b border-gray-200 px-5 py-3.5">
            <div>
              <h2 className="text-sm font-semibold text-gray-900">
                Action Required — Assigned to You
              </h2>
              <p className="text-xs text-gray-500">
                Leave requests where HR Administrator is the designated approver
              </p>
            </div>
            <button
              onClick={() => setActiveTab("all-applications")}
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          {assignedToMePending.length === 0 ? (
            <EmptyState
              icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" />}
              title="No pending approvals assigned to you"
              description="All leave requests assigned directly to HR have been processed."
            />
          ) : (
            <div className="divide-y divide-gray-100">
              {assignedToMePending.map((req) => {
                const emp = getEmployee(req.employeeId);
                return (
                  <div
                    key={req.id}
                    onClick={() => setSelectedRequest(req)}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 hover:bg-gray-50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                          emp?.avatarColor ?? "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {emp?.avatarInitials}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-gray-900">{emp?.name}</span>
                          <span className="text-xs text-gray-400">· {emp?.department}</span>
                        </div>
                        <div className="mt-1 flex items-center gap-2">
                          <LeaveTypeBadge type={req.leaveType} />
                          <span className="text-xs text-gray-600">
                            {formatDateRange(req.startDate, req.endDate)} ({req.totalDays}d)
                          </span>
                        </div>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedRequest(req);
                      }}
                    >
                      Review
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Department Summary */}
        <Card className="overflow-hidden">
          <div className="border-b border-gray-200 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-gray-900">Department Snapshot</h2>
          </div>
          <div className="divide-y divide-gray-100">
            {deptBreakdown.map((d) => (
              <div key={d.dept} className="flex items-center justify-between px-5 py-3 text-xs">
                <div>
                  <p className="font-medium text-gray-900">{d.dept}</p>
                  <p className="text-gray-500">{d.headcount} employees</p>
                </div>
                <div className="flex items-center gap-2 tabular-nums">
                  {d.activeLeave > 0 && (
                    <span className="rounded-full bg-indigo-50 px-2 py-0.5 font-medium text-indigo-700">
                      {d.activeLeave} out
                    </span>
                  )}
                  {d.pending > 0 && (
                    <span className="rounded-full bg-amber-50 px-2 py-0.5 font-medium text-amber-700">
                      {d.pending} pending
                    </span>
                  )}
                  {d.activeLeave === 0 && d.pending === 0 && (
                    <span className="text-gray-400">All available</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent Org Activity */}
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-3.5">
          <h2 className="text-sm font-semibold text-gray-900">Recent Organization Activity</h2>
          <button
            onClick={() => setActiveTab("leave-records")}
            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
          >
            Full records <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50/70 text-xs font-medium text-gray-500">
              <tr>
                <th className="px-4 py-2.5">Employee</th>
                <th className="px-4 py-2.5">Department</th>
                <th className="px-4 py-2.5">Type</th>
                <th className="px-4 py-2.5">Dates</th>
                <th className="px-4 py-2.5">Days</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {requests.slice(0, 6).map((req) => {
                const emp = getEmployee(req.employeeId);
                return (
                  <tr
                    key={req.id}
                    onClick={() => setSelectedRequest(req)}
                    className="hover:bg-gray-50 transition-colors cursor-pointer"
                  >
                    <td className="px-4 py-3 text-xs font-medium text-gray-900">{emp?.name}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">{emp?.department}</td>
                    <td className="px-4 py-3">
                      <LeaveTypeBadge type={req.leaveType} />
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-700">
                      {formatDateRange(req.startDate, req.endDate)}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-gray-700 tabular-nums">
                      {req.totalDays}d
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={req.status} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <RequestDetailDrawer request={selectedRequest} onClose={() => setSelectedRequest(null)} />
    </div>
  );
}

function MetricCard({
  label,
  value,
  sub,
  icon,
  bg,
}: {
  label: string;
  value: number;
  sub: string;
  icon: React.ReactNode;
  bg: string;
}) {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-gray-500">{label}</span>
        <div className={`flex h-7 w-7 items-center justify-center rounded-md ${bg}`}>{icon}</div>
      </div>
      <p className="mt-3 text-2xl font-semibold text-gray-900 tabular-nums">{value}</p>
      <p className="mt-1 text-xs text-gray-500">{sub}</p>
    </Card>
  );
}
