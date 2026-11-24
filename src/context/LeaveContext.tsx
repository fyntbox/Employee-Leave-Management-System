"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  AppNotification,
  Employee,
  LeaveRequest,
  LeaveType,
  NavTab,
  Role,
} from "@/types/leave";
import {
  DEMO_PERSONA_IDS,
  INITIAL_EMPLOYEES,
  INITIAL_LEAVE_REQUESTS,
  INITIAL_NOTIFICATIONS,
} from "@/data/mockData";
import {
  calculateBusinessDays,
  findEmployeeOverlaps,
  formatDateRange,
  getAvailableBalance,
  LEAVE_TYPE_LABELS,
} from "@/utils/leaveUtils";
import { useToast } from "@/components/ui/Toast";

const STORAGE_KEY = "leaveflow_demo_state_v1";

interface SubmitLeaveInput {
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
  documentName?: string;
}

interface ActionResult {
  ok: boolean;
  error?: string;
}

interface LeaveContextValue {
  role: Role;
  setRole: (role: Role) => void;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  currentUser: Employee;
  employees: Employee[];
  requests: LeaveRequest[];
  notifications: AppNotification[];
  unreadCount: number;
  getEmployee: (id: string | null) => Employee | undefined;
  submitLeaveRequest: (input: SubmitLeaveInput) => ActionResult;
  recallLeaveRequest: (requestId: string) => ActionResult;
  cancelApprovedLeave: (requestId: string) => ActionResult;
  approveLeaveRequest: (requestId: string, comment?: string) => ActionResult;
  rejectLeaveRequest: (requestId: string, comment?: string) => ActionResult;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  resetDemoData: () => void;
}

const LeaveContext = createContext<LeaveContextValue | null>(null);

export function LeaveProvider({ children }: { children: React.ReactNode }) {
  const { showToast } = useToast();
  const [role, setRoleState] = useState<Role>("hr");
  const [activeTab, setActiveTab] = useState<NavTab>("dashboard");
  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES);
  const [requests, setRequests] = useState<LeaveRequest[]>(INITIAL_LEAVE_REQUESTS);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.employees) setEmployees(parsed.employees);
        if (parsed.requests) setRequests(parsed.requests);
        if (parsed.notifications) setNotifications(parsed.notifications);
        if (parsed.role) setRoleState(parsed.role);
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ role, employees, requests, notifications })
      );
    } catch {
      // ignore storage errors
    }
  }, [hydrated, role, employees, requests, notifications]);

  const currentUser = useMemo(() => {
    const id = DEMO_PERSONA_IDS[role];
    return employees.find((e) => e.id === id) ?? employees[0];
  }, [employees, role]);

  const setRole = useCallback((nextRole: Role) => {
    setRoleState(nextRole);
    setActiveTab("dashboard");
  }, []);

  const getEmployee = useCallback(
    (id: string | null) => {
      if (!id) return undefined;
      return employees.find((e) => e.id === id);
    },
    [employees]
  );

  const pushNotification = useCallback(
    (
      recipientId: string,
      title: string,
      message: string,
      type: AppNotification["type"],
      requestId?: string
    ) => {
      const notif: AppNotification = {
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        recipientId,
        title,
        message,
        type,
        read: false,
        createdAt: new Date().toISOString(),
        requestId,
      };
      setNotifications((prev) => [notif, ...prev]);
    },
    []
  );

  const submitLeaveRequest = useCallback(
    (input: SubmitLeaveInput): ActionResult => {
      const { leaveType, startDate, endDate, reason, documentName } = input;
      if (!startDate || !endDate || !reason.trim()) {
        return { ok: false, error: "Please fill in all required fields." };
      }

      const totalDays = calculateBusinessDays(startDate, endDate);
      if (totalDays < 0) {
        return { ok: false, error: "End date cannot be earlier than start date." };
      }
      if (totalDays === 0) {
        return {
          ok: false,
          error: "Selected date range only contains weekend days (0 business days).",
        };
      }

      const available = getAvailableBalance(currentUser, leaveType);
      if (available !== null && totalDays > available) {
        return {
          ok: false,
          error: `Insufficient ${LEAVE_TYPE_LABELS[leaveType]} balance. Requested ${totalDays} day(s), available ${available} day(s).`,
        };
      }

      const overlaps = findEmployeeOverlaps(currentUser.id, startDate, endDate, requests);
      if (overlaps.length > 0) {
        return {
          ok: false,
          error: `Overlaps with your existing ${overlaps[0].status} request (${formatDateRange(
            overlaps[0].startDate,
            overlaps[0].endDate
          )}).`,
        };
      }

      const approverId = currentUser.managerId ?? "emp-3";
      const now = new Date().toISOString();
      const newReq: LeaveRequest = {
        id: `LR-2026-${String(requests.length + 81).padStart(3, "0")}`,
        employeeId: currentUser.id,
        leaveType,
        startDate,
        endDate,
        totalDays,
        reason: reason.trim(),
        documentName: documentName || undefined,
        status: "pending",
        approverId,
        createdAt: now,
        updatedAt: now,
      };

      setRequests((prev) => [newReq, ...prev]);
      pushNotification(
        approverId,
        "New Leave Request",
        `${currentUser.name} requested ${totalDays} day(s) of ${LEAVE_TYPE_LABELS[leaveType]} (${formatDateRange(
          startDate,
          endDate
        )}).`,
        "info",
        newReq.id
      );

      showToast(
        "Leave request submitted",
        "success",
        `${totalDays} day(s) of ${LEAVE_TYPE_LABELS[leaveType]} sent for approval.`
      );
      return { ok: true };
    },
    [currentUser, requests, pushNotification, showToast]
  );

  const recallLeaveRequest = useCallback(
    (requestId: string): ActionResult => {
      const req = requests.find((r) => r.id === requestId);
      if (!req) return { ok: false, error: "Request not found." };
      if (req.employeeId !== currentUser.id) {
        return { ok: false, error: "You can only recall your own leave requests." };
      }
      if (req.status !== "pending") {
        return { ok: false, error: "Only pending requests can be recalled." };
      }

      setRequests((prev) =>
        prev.map((r) =>
          r.id === requestId
            ? { ...r, status: "recalled", updatedAt: new Date().toISOString() }
            : r
        )
      );
      pushNotification(
        req.approverId,
        "Leave Request Recalled",
        `${currentUser.name} recalled their ${LEAVE_TYPE_LABELS[req.leaveType]} request (${formatDateRange(
          req.startDate,
          req.endDate
        )}).`,
        "warning",
        req.id
      );
      showToast("Request recalled", "info", "Your pending leave request has been withdrawn.");
      return { ok: true };
    },
    [requests, currentUser, pushNotification, showToast]
  );

  const cancelApprovedLeave = useCallback(
    (requestId: string): ActionResult => {
      const req = requests.find((r) => r.id === requestId);
      if (!req) return { ok: false, error: "Request not found." };
      if (req.employeeId !== currentUser.id) {
        return { ok: false, error: "You can only cancel your own approved leave." };
      }
      if (req.status !== "approved") {
        return { ok: false, error: "Only approved leave requests can be cancelled." };
      }

      setRequests((prev) =>
        prev.map((r) =>
          r.id === requestId
            ? { ...r, status: "cancelled", updatedAt: new Date().toISOString() }
            : r
        )
      );

      // Restore leave balance
      setEmployees((prev) =>
        prev.map((emp) => {
          if (emp.id !== req.employeeId) return emp;
          const nextBal = { ...emp.balances };
          if (req.leaveType === "unpaid") {
            nextBal.unpaidUsed = Math.max(0, nextBal.unpaidUsed - req.totalDays);
          } else {
            nextBal[req.leaveType] += req.totalDays;
          }
          return { ...emp, balances: nextBal };
        })
      );

      pushNotification(
        req.approverId,
        "Approved Leave Cancelled",
        `${currentUser.name} cancelled their approved ${LEAVE_TYPE_LABELS[req.leaveType]} (${formatDateRange(
          req.startDate,
          req.endDate
        )}). Balance restored.`,
        "warning",
        req.id
      );
      showToast(
        "Approved leave cancelled",
        "info",
        `${req.totalDays} day(s) restored to your ${LEAVE_TYPE_LABELS[req.leaveType]} balance.`
      );
      return { ok: true };
    },
    [requests, currentUser, pushNotification, showToast]
  );

  const approveLeaveRequest = useCallback(
    (requestId: string, comment?: string): ActionResult => {
      const req = requests.find((r) => r.id === requestId);
      if (!req) return { ok: false, error: "Request not found." };
      if (req.status !== "pending") {
        return { ok: false, error: "Only pending requests can be approved." };
      }
      if (req.approverId !== currentUser.id) {
        showToast(
          "Permission denied",
          "error",
          "Only the assigned approver can approve this request."
        );
        return { ok: false, error: "You do not have permission to approve this request." };
      }

      const applicant = employees.find((e) => e.id === req.employeeId);
      if (applicant) {
        const available = getAvailableBalance(applicant, req.leaveType);
        if (available !== null && req.totalDays > available) {
          return {
            ok: false,
            error: `Employee no longer has sufficient ${LEAVE_TYPE_LABELS[req.leaveType]} balance.`,
          };
        }
      }

      setRequests((prev) =>
        prev.map((r) =>
          r.id === requestId
            ? {
                ...r,
                status: "approved",
                approverComment: comment?.trim() || "Approved.",
                updatedAt: new Date().toISOString(),
              }
            : r
        )
      );

      // Deduct balance
      setEmployees((prev) =>
        prev.map((emp) => {
          if (emp.id !== req.employeeId) return emp;
          const nextBal = { ...emp.balances };
          if (req.leaveType === "unpaid") {
            nextBal.unpaidUsed += req.totalDays;
          } else {
            nextBal[req.leaveType] = Math.max(0, nextBal[req.leaveType] - req.totalDays);
          }
          return { ...emp, balances: nextBal };
        })
      );

      pushNotification(
        req.employeeId,
        "Leave Request Approved",
        `${currentUser.name} approved your ${LEAVE_TYPE_LABELS[req.leaveType]} for ${formatDateRange(
          req.startDate,
          req.endDate
        )}.`,
        "success",
        req.id
      );

      showToast("Request approved", "success", `Approved ${applicant?.name ?? "employee"}'s leave.`);
      return { ok: true };
    },
    [requests, currentUser, employees, pushNotification, showToast]
  );

  const rejectLeaveRequest = useCallback(
    (requestId: string, comment?: string): ActionResult => {
      const req = requests.find((r) => r.id === requestId);
      if (!req) return { ok: false, error: "Request not found." };
      if (req.status !== "pending") {
        return { ok: false, error: "Only pending requests can be rejected." };
      }
      if (req.approverId !== currentUser.id) {
        showToast(
          "Permission denied",
          "error",
          "Only the assigned approver can reject this request."
        );
        return { ok: false, error: "You do not have permission to reject this request." };
      }

      const applicant = employees.find((e) => e.id === req.employeeId);
      setRequests((prev) =>
        prev.map((r) =>
          r.id === requestId
            ? {
                ...r,
                status: "rejected",
                approverComment: comment?.trim() || "Request could not be accommodated.",
                updatedAt: new Date().toISOString(),
              }
            : r
        )
      );

      pushNotification(
        req.employeeId,
        "Leave Request Rejected",
        `${currentUser.name} rejected your ${LEAVE_TYPE_LABELS[req.leaveType]} for ${formatDateRange(
          req.startDate,
          req.endDate
        )}.`,
        "error",
        req.id
      );

      showToast("Request rejected", "info", `Rejected ${applicant?.name ?? "employee"}'s leave.`);
      return { ok: true };
    },
    [requests, currentUser, employees, pushNotification, showToast]
  );

  const userNotifications = useMemo(
    () => notifications.filter((n) => n.recipientId === currentUser.id),
    [notifications, currentUser.id]
  );

  const unreadCount = useMemo(
    () => userNotifications.filter((n) => !n.read).length,
    [userNotifications]
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) =>
      prev.map((n) => (n.recipientId === currentUser.id ? { ...n, read: true } : n))
    );
  }, [currentUser.id]);

  const resetDemoData = useCallback(() => {
    setEmployees(INITIAL_EMPLOYEES);
    setRequests(INITIAL_LEAVE_REQUESTS);
    setNotifications(INITIAL_NOTIFICATIONS);
    localStorage.removeItem(STORAGE_KEY);
    showToast("Demo data reset", "info", "All leave requests and balances restored to defaults.");
  }, [showToast]);

  return (
    <LeaveContext.Provider
      value={{
        role,
        setRole,
        activeTab,
        setActiveTab,
        currentUser,
        employees,
        requests,
        notifications: userNotifications,
        unreadCount,
        getEmployee,
        submitLeaveRequest,
        recallLeaveRequest,
        cancelApprovedLeave,
        approveLeaveRequest,
        rejectLeaveRequest,
        markNotificationRead,
        markAllNotificationsRead,
        resetDemoData,
      }}
    >
      {children}
    </LeaveContext.Provider>
  );
}

export function useLeave() {
  const ctx = useContext(LeaveContext);
  if (!ctx) throw new Error("useLeave must be used within LeaveProvider");
  return ctx;
}
