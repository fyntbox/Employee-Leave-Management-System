"use client";

import React, { useState } from "react";
import { useLeave } from "@/context/LeaveContext";
import { LeaveRequest } from "@/types/leave";
import { BalanceCards } from "@/components/leave/BalanceCards";
import { RequestDetailDrawer } from "@/components/leave/RequestDetailDrawer";
import {
  Button,
  Card,
  EmptyState,
  LeaveTypeBadge,
  StatusBadge,
} from "@/components/ui/Primitives";
import { formatDateRange } from "@/utils/leaveUtils";
import { ArrowRight, CalendarDays, ClipboardList, FilePlus2 } from "lucide-react";

export function EmployeeDashboard() {
  const { currentUser, requests, setActiveTab } = useLeave();
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);

  const myRequests = requests.filter((r) => r.employeeId === currentUser.id);
  const pendingCount = myRequests.filter((r) => r.status === "pending").length;
  const upcomingApproved = myRequests.filter(
    (r) => r.status === "approved" && r.endDate >= "2026-11-24"
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-gray-900">
            Welcome back, {currentUser.name.split(" ")[0]}
          </h1>
          <p className="mt-0.5 text-sm text-gray-500">
            {currentUser.designation} · {currentUser.department} · {pendingCount} pending{" "}
            {pendingCount === 1 ? "request" : "requests"}
          </p>
        </div>
        <Button onClick={() => setActiveTab("apply")}>
          <FilePlus2 className="h-4 w-4" />
          Apply for Leave
        </Button>
      </div>

      {/* Balances */}
      <BalanceCards employee={currentUser} />

      {/* Two-column content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Applications */}
        <Card className="lg:col-span-2 overflow-hidden">
          <div className="flex items-center justify-between border-b border-gray-200 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-gray-900">Recent Applications</h2>
            <button
              onClick={() => setActiveTab("my-applications")}
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          {myRequests.length === 0 ? (
            <EmptyState
              icon={<ClipboardList className="h-5 w-5" />}
              title="No leave applications yet"
              description="Submit your first leave request to track approvals and balances here."
              action={
                <Button size="sm" onClick={() => setActiveTab("apply")}>
                  Apply for Leave
                </Button>
              }
            />
          ) : (
            <div className="divide-y divide-gray-100">
              {myRequests.slice(0, 5).map((req) => (
                <div
                  key={req.id}
                  onClick={() => setSelectedRequest(req)}
                  className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <LeaveTypeBadge type={req.leaveType} />
                      <span className="text-sm font-medium text-gray-900">
                        {formatDateRange(req.startDate, req.endDate)}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-gray-500">{req.reason}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-medium text-gray-600 tabular-nums">
                      {req.totalDays}d
                    </span>
                    <StatusBadge status={req.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Upcoming Approved Leave */}
        <Card className="overflow-hidden">
          <div className="border-b border-gray-200 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-gray-900">Upcoming Approved Leave</h2>
          </div>
          {upcomingApproved.length === 0 ? (
            <EmptyState
              icon={<CalendarDays className="h-5 w-5" />}
              title="No upcoming leave"
              description="Approved future leave dates will appear here."
            />
          ) : (
            <div className="divide-y divide-gray-100">
              {upcomingApproved.map((req) => (
                <div
                  key={req.id}
                  onClick={() => setSelectedRequest(req)}
                  className="px-5 py-3.5 hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-900">
                      {formatDateRange(req.startDate, req.endDate)}
                    </span>
                    <span className="text-xs font-semibold text-emerald-700 tabular-nums">
                      {req.totalDays} {req.totalDays === 1 ? "day" : "days"}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between">
                    <LeaveTypeBadge type={req.leaveType} />
                    <span className="text-[11px] text-gray-400">Click to view or cancel</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <RequestDetailDrawer request={selectedRequest} onClose={() => setSelectedRequest(null)} />
    </div>
  );
}
