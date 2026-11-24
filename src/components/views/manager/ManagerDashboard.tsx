"use client";

import React, { useState } from "react";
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
import { findTeamConflicts, formatDateRange } from "@/utils/leaveUtils";
import {
  AlertTriangle,
  ArrowRight,
  CalendarOff,
  CheckCircle2,
  Clock,
  Users,
} from "lucide-react";

export function ManagerDashboard() {
  const { currentUser, employees, requests, getEmployee, setActiveTab } = useLeave();
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);

  const directReports = employees.filter((e) => e.managerId === currentUser.id);
  const reportIds = new Set(directReports.map((e) => e.id));

  const teamRequests = requests.filter((r) => reportIds.has(r.employeeId));
  const pendingTeam = teamRequests.filter((r) => r.status === "pending");

  const onLeaveToday = teamRequests.filter(
    (r) => r.status === "approved" && r.startDate <= "2026-11-24" && r.endDate >= "2026-11-24"
  );

  const conflictRequests = pendingTeam.filter((req) => {
    const emp = getEmployee(req.employeeId);
    if (!emp) return false;
    return findTeamConflicts(emp, req.startDate, req.endDate, requests, employees, req.id).length > 0;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-gray-900">
            Manager Dashboard
          </h1>
          <p className="mt-0.5 text-sm text-gray-500">
            {currentUser.department} Team · {directReports.length} direct reports
          </p>
        </div>
        <Button size="sm" onClick={() => setActiveTab("team-applications")}>
          Review Team Requests ({pendingTeam.length})
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Pending Approvals"
          value={pendingTeam.length}
          icon={<Clock className="h-4 w-4 text-amber-600" />}
          bg="bg-amber-50"
        />
        <KpiCard
          label="Team Members"
          value={directReports.length}
          icon={<Users className="h-4 w-4 text-indigo-600" />}
          bg="bg-indigo-50"
        />
        <KpiCard
          label="On Leave Today"
          value={onLeaveToday.length}
          icon={<CalendarOff className="h-4 w-4 text-sky-600" />}
          bg="bg-sky-50"
        />
        <KpiCard
          label="Overlap Warnings"
          value={conflictRequests.length}
          icon={<AlertTriangle className="h-4 w-4 text-rose-600" />}
          bg="bg-rose-50"
        />
      </div>

      {/* Pending Queue */}
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-3.5">
          <h2 className="text-sm font-semibold text-gray-900">Pending Team Requests</h2>
          <button
            onClick={() => setActiveTab("team-applications")}
            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
          >
            Open queue <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        {pendingTeam.length === 0 ? (
          <EmptyState
            icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" />}
            title="All caught up!"
            description="There are no pending leave requests from your team right now."
          />
        ) : (
          <div className="divide-y divide-gray-100">
            {pendingTeam.map((req) => {
              const emp = getEmployee(req.employeeId);
              const conflicts = emp
                ? findTeamConflicts(emp, req.startDate, req.endDate, requests, employees, req.id)
                : [];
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
                      {emp?.avatarInitials ?? "??"}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-gray-900">{emp?.name}</span>
                        <LeaveTypeBadge type={req.leaveType} />
                        {conflicts.length > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-medium text-amber-700">
                            <AlertTriangle className="h-3 w-3" />
                            {conflicts.length} team overlap
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-gray-500">
                        {formatDateRange(req.startDate, req.endDate)} · {req.totalDays}d —{" "}
                        {req.reason}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge status={req.status} />
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedRequest(req);
                      }}
                    >
                      Review
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <RequestDetailDrawer request={selectedRequest} onClose={() => setSelectedRequest(null)} />
    </div>
  );
}

function KpiCard({
  label,
  value,
  icon,
  bg,
}: {
  label: string;
  value: number;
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
    </Card>
  );
}
