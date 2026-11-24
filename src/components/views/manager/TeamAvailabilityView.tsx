"use client";

import React, { useMemo } from "react";
import { useLeave } from "@/context/LeaveContext";
import { Card } from "@/components/ui/Primitives";
import { AlertTriangle } from "lucide-react";

// Generate 14 weekdays starting from 2026-11-23 (Mon) to 2026-12-10 (Thu)
function getUpcomingWeekdays(): Array<{ iso: string; dayName: string; dayNum: string; month: string }> {
  const days: Array<{ iso: string; dayName: string; dayNum: string; month: string }> = [];
  const cursor = new Date(2026, 10, 23); // Nov 23, 2026
  while (days.length < 15) {
    const dow = cursor.getDay();
    if (dow !== 0 && dow !== 6) {
      const y = cursor.getFullYear();
      const m = String(cursor.getMonth() + 1).padStart(2, "0");
      const d = String(cursor.getDate()).padStart(2, "0");
      days.push({
        iso: `${y}-${m}-${d}`,
        dayName: cursor.toLocaleDateString("en-US", { weekday: "short" }),
        dayNum: String(cursor.getDate()),
        month: cursor.toLocaleDateString("en-US", { month: "short" }),
      });
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

export function TeamAvailabilityView() {
  const { currentUser, employees, requests } = useLeave();
  const weekdays = useMemo(() => getUpcomingWeekdays(), []);

  const teamMembers = useMemo(
    () => employees.filter((e) => e.managerId === currentUser.id),
    [employees, currentUser.id]
  );

  const getCellStatus = (employeeId: string, isoDate: string) => {
    const match = requests.find(
      (r) =>
        r.employeeId === employeeId &&
        (r.status === "approved" || r.status === "pending") &&
        r.startDate <= isoDate &&
        r.endDate >= isoDate
    );
    return match ? match.status : null;
  };

  // Count how many team members are out/pending per day to highlight overlap days
  const overlapByDay = useMemo(() => {
    const map: Record<string, number> = {};
    for (const day of weekdays) {
      let count = 0;
      for (const m of teamMembers) {
        if (getCellStatus(m.id, day.iso)) count++;
      }
      map[day.iso] = count;
    }
    return map;
  }, [weekdays, teamMembers, requests]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-gray-900">Team Availability</h1>
          <p className="mt-0.5 text-sm text-gray-500">
            Upcoming 3-week weekday availability for your direct reports. Days with 2+ members out
            are flagged.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs text-gray-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-emerald-500" /> Approved
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-amber-400" /> Pending
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-gray-100 border border-gray-200" /> Available
          </span>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-gray-200 bg-gray-50/70">
              <tr>
                <th className="sticky left-0 z-10 bg-gray-50 px-4 py-3 font-medium text-gray-600 min-w-44">
                  Team Member
                </th>
                {weekdays.map((d) => {
                  const isConflict = overlapByDay[d.iso] >= 2;
                  return (
                    <th
                      key={d.iso}
                      className={`px-2 py-2.5 text-center font-medium min-w-12 ${
                        isConflict ? "bg-amber-50/80 text-amber-800" : "text-gray-500"
                      }`}
                    >
                      <div className="text-[10px] uppercase">{d.dayName}</div>
                      <div className="mt-0.5 text-xs font-semibold tabular-nums">
                        {d.month} {d.dayNum}
                      </div>
                      {isConflict && (
                        <div className="mt-0.5 flex justify-center" title="Multiple team members out">
                          <AlertTriangle className="h-3 w-3 text-amber-600" />
                        </div>
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {teamMembers.map((member) => (
                <tr key={member.id} className="hover:bg-gray-50/50">
                  <td className="sticky left-0 z-10 bg-white px-4 py-3 border-r border-gray-100">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${member.avatarColor}`}
                      >
                        {member.avatarInitials}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-gray-900">{member.name}</p>
                        <p className="truncate text-[11px] text-gray-500">{member.designation}</p>
                      </div>
                    </div>
                  </td>
                  {weekdays.map((d) => {
                    const status = getCellStatus(member.id, d.iso);
                    return (
                      <td key={d.iso} className="px-1.5 py-2.5 text-center">
                        {status === "approved" ? (
                          <div
                            title={`${member.name}: Approved leave`}
                            className="mx-auto h-6 w-full rounded bg-emerald-500/90 text-[10px] font-medium text-white flex items-center justify-center"
                          >
                            Out
                          </div>
                        ) : status === "pending" ? (
                          <div
                            title={`${member.name}: Pending leave request`}
                            className="mx-auto h-6 w-full rounded bg-amber-400/90 text-[10px] font-medium text-amber-950 flex items-center justify-center"
                          >
                            Req
                          </div>
                        ) : (
                          <div className="mx-auto h-6 w-full rounded bg-gray-100/70" />
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
