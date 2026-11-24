import { Employee, LeaveRequest, LeaveType } from "@/types/leave";

export const LEAVE_TYPE_LABELS: Record<LeaveType, string> = {
  casual: "Casual Leave",
  sick: "Sick Leave",
  earned: "Earned Leave",
  unpaid: "Unpaid Leave",
};

/**
 * Parse YYYY-MM-DD safely in local time to avoid UTC timezone off-by-one bugs.
 */
export function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/**
 * Format YYYY-MM-DD to readable date like "Nov 26, 2026".
 */
export function formatDate(dateStr: string): string {
  if (!dateStr) return "—";
  const date = parseLocalDate(dateStr);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Format date range cleanly.
 */
export function formatDateRange(startDate: string, endDate: string): string {
  if (startDate === endDate) return formatDate(startDate);
  const start = parseLocalDate(startDate);
  const end = parseLocalDate(endDate);
  if (start.getFullYear() === end.getFullYear()) {
    const s = start.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const e = end.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    return `${s} – ${e}`;
  }
  return `${formatDate(startDate)} – ${formatDate(endDate)}`;
}

/**
 * Format ISO timestamp to relative or short date-time.
 */
export function formatTimestamp(isoStr: string): string {
  const date = new Date(isoStr);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/**
 * Calculate business days between startDate and endDate (inclusive), excluding weekends (Sat/Sun).
 * Returns -1 if endDate < startDate.
 */
export function calculateBusinessDays(startDate: string, endDate: string): number {
  if (!startDate || !endDate) return 0;
  const start = parseLocalDate(startDate);
  const end = parseLocalDate(endDate);
  if (end < start) return -1;

  let count = 0;
  const cursor = new Date(start);
  while (cursor <= end) {
    const day = cursor.getDay();
    if (day !== 0 && day !== 6) {
      count++;
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return count;
}

/**
 * Check if two YYYY-MM-DD ranges overlap (inclusive).
 */
export function datesOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string
): boolean {
  return startA <= endB && endA >= startB;
}

/**
 * Get available balance for a given leave type.
 * Unpaid leave has no cap (returns null to indicate unlimited).
 */
export function getAvailableBalance(
  employee: Employee,
  leaveType: LeaveType
): number | null {
  if (leaveType === "unpaid") return null;
  return employee.balances[leaveType];
}

/**
 * Find overlapping active (pending or approved) requests for the same employee.
 */
export function findEmployeeOverlaps(
  employeeId: string,
  startDate: string,
  endDate: string,
  requests: LeaveRequest[],
  excludeRequestId?: string
): LeaveRequest[] {
  if (!startDate || !endDate || endDate < startDate) return [];
  return requests.filter(
    (req) =>
      req.employeeId === employeeId &&
      req.id !== excludeRequestId &&
      (req.status === "pending" || req.status === "approved") &&
      datesOverlap(startDate, endDate, req.startDate, req.endDate)
  );
}

/**
 * Find overlapping active (pending or approved) requests from teammates
 * (same manager or same department, excluding the requesting employee).
 */
export function findTeamConflicts(
  employee: Employee,
  startDate: string,
  endDate: string,
  requests: LeaveRequest[],
  employees: Employee[],
  excludeRequestId?: string
): Array<{ request: LeaveRequest; teammate: Employee }> {
  if (!startDate || !endDate || endDate < startDate) return [];

  const teammateIds = new Set(
    employees
      .filter(
        (e) =>
          e.id !== employee.id &&
          (e.department === employee.department ||
            (employee.managerId && e.managerId === employee.managerId))
      )
      .map((e) => e.id)
  );

  const conflicts: Array<{ request: LeaveRequest; teammate: Employee }> = [];
  for (const req of requests) {
    if (
      req.id !== excludeRequestId &&
      teammateIds.has(req.employeeId) &&
      (req.status === "pending" || req.status === "approved") &&
      datesOverlap(startDate, endDate, req.startDate, req.endDate)
    ) {
      const teammate = employees.find((e) => e.id === req.employeeId);
      if (teammate) {
        conflicts.push({ request: req, teammate });
      }
    }
  }
  return conflicts;
}

/**
 * Export leave records to CSV and trigger browser download.
 */
export function exportLeaveRecordsCSV(
  requests: LeaveRequest[],
  employees: Employee[]
): void {
  const empMap = new Map(employees.map((e) => [e.id, e]));
  const headers = [
    "Request ID",
    "Employee Code",
    "Employee Name",
    "Department",
    "Leave Type",
    "Start Date",
    "End Date",
    "Total Days",
    "Status",
    "Approver",
    "Reason",
    "Approver Comment",
  ];

  const escape = (val: string | number | undefined) => {
    const str = String(val ?? "");
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = requests.map((r) => {
    const emp = empMap.get(r.employeeId);
    const approver = empMap.get(r.approverId);
    return [
      r.id,
      emp?.employeeCode ?? "",
      emp?.name ?? "",
      emp?.department ?? "",
      LEAVE_TYPE_LABELS[r.leaveType],
      r.startDate,
      r.endDate,
      r.totalDays,
      r.status,
      approver?.name ?? "",
      r.reason,
      r.approverComment ?? "",
    ]
      .map(escape)
      .join(",");
  });

  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `leave-records-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
