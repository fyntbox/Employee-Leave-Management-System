export type Role = "employee" | "manager" | "hr";

export type LeaveType = "casual" | "sick" | "earned" | "unpaid";

export type LeaveStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "recalled"
  | "cancelled";

export interface LeaveBalance {
  casual: number;
  sick: number;
  earned: number;
  unpaidUsed: number;
}

export interface LeaveEntitlement {
  casual: number;
  sick: number;
  earned: number;
}

export interface Employee {
  id: string;
  employeeCode: string;
  name: string;
  email: string;
  department: string;
  designation: string;
  managerId: string | null;
  role: Role;
  avatarInitials: string;
  avatarColor: string;
  balances: LeaveBalance;
  entitlements: LeaveEntitlement;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  leaveType: LeaveType;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  totalDays: number;
  reason: string;
  documentName?: string;
  status: LeaveStatus;
  approverId: string;
  approverComment?: string;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export interface AppNotification {
  id: string;
  recipientId: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
  read: boolean;
  createdAt: string;
  requestId?: string;
}

export type NavTab =
  // Employee
  | "dashboard"
  | "apply"
  | "my-applications"
  | "history"
  // Manager
  | "my-leave"
  | "team-applications"
  | "team-availability"
  // HR
  | "all-applications"
  | "employees"
  | "leave-records";
