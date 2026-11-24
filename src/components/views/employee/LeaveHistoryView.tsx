"use client";

import React from "react";
import { useLeave } from "@/context/LeaveContext";
import { BalanceCards } from "@/components/leave/BalanceCards";
import { Card, EmptyState, LeaveTypeBadge, StatusBadge } from "@/components/ui/Primitives";
import { formatDateRange } from "@/utils/leaveUtils";
import { History } from "lucide-react";

export function LeaveHistoryView() {
  const { currentUser, requests } = useLeave();
  const history = requests.filter((r) => r.employeeId === currentUser.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-gray-900">
          Leave Balance & History
        </h1>
        <p className="mt-0.5 text-sm text-gray-500">
          Your current annual leave entitlements, remaining balances, and full leave record.
        </p>
      </div>

      <BalanceCards employee={currentUser} />

      <Card className="overflow-hidden">
        <div className="border-b border-gray-200 px-5 py-3.5">
          <h2 className="text-sm font-semibold text-gray-900">Personal Leave History</h2>
        </div>
        {history.length === 0 ? (
          <EmptyState
            icon={<History className="h-5 w-5" />}
            title="No leave history"
            description="Your past and current leave applications will be listed here."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50/70 text-xs font-medium text-gray-500">
                <tr>
                  <th className="px-4 py-3">Date Range</th>
                  <th className="px-4 py-3">Leave Type</th>
                  <th className="px-4 py-3">Days</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Reason / Feedback</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {history.map((req) => (
                  <tr key={req.id} className="hover:bg-gray-50/60">
                    <td className="px-4 py-3 text-xs font-medium text-gray-900 whitespace-nowrap">
                      {formatDateRange(req.startDate, req.endDate)}
                    </td>
                    <td className="px-4 py-3">
                      <LeaveTypeBadge type={req.leaveType} />
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-gray-700 tabular-nums">
                      {req.totalDays}d
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600 max-w-md">
                      <p className="truncate">{req.reason}</p>
                      {req.approverComment && (
                        <p className="mt-0.5 text-[11px] text-indigo-600 truncate">
                          Approver: {req.approverComment}
                        </p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
