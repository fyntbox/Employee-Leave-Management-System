"use client";

import React from "react";
import { useLeave } from "@/context/LeaveContext";
import { NavTab, Role } from "@/types/leave";
import {
  LayoutDashboard,
  FilePlus2,
  ClipboardList,
  History,
  Users,
  CalendarRange,
  Building2,
  BookOpenCheck,
  RotateCcw,
  CalendarCheck2,
  UserCheck,
} from "lucide-react";

interface NavItem {
  id: NavTab;
  label: string;
  icon: React.ReactNode;
  badgeCount?: number;
}

export function Sidebar() {
  const { role, activeTab, setActiveTab, currentUser, requests, resetDemoData } = useLeave();

  const pendingTeamCount = requests.filter(
    (r) => r.approverId === currentUser.id && r.status === "pending"
  ).length;

  const totalPendingOrg = requests.filter((r) => r.status === "pending").length;

  const navByRole: Record<Role, NavItem[]> = {
    employee: [
      { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
      { id: "apply", label: "Apply for Leave", icon: <FilePlus2 className="h-4 w-4" /> },
      { id: "my-applications", label: "My Applications", icon: <ClipboardList className="h-4 w-4" /> },
      { id: "history", label: "Leave Balance & History", icon: <History className="h-4 w-4" /> },
    ],
    manager: [
      { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
      { id: "my-leave", label: "My Leave", icon: <CalendarCheck2 className="h-4 w-4" /> },
      {
        id: "team-applications",
        label: "Team Applications",
        icon: <UserCheck className="h-4 w-4" />,
        badgeCount: pendingTeamCount,
      },
      { id: "team-availability", label: "Team Availability", icon: <CalendarRange className="h-4 w-4" /> },
    ],
    hr: [
      { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
      { id: "my-leave", label: "My Leave", icon: <CalendarCheck2 className="h-4 w-4" /> },
      {
        id: "all-applications",
        label: "Leave Applications",
        icon: <ClipboardList className="h-4 w-4" />,
        badgeCount: totalPendingOrg,
      },
      { id: "employees", label: "Employee Management", icon: <Users className="h-4 w-4" /> },
      { id: "leave-records", label: "Leave Records", icon: <BookOpenCheck className="h-4 w-4" /> },
    ],
  };

  const items = navByRole[role];

  return (
    <aside className="hidden md:flex w-60 shrink-0 flex-col border-r border-gray-200 bg-white">
      {/* Brand */}
      <div className="flex h-14 items-center gap-2.5 border-b border-gray-200 px-5">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-indigo-600 text-white">
          <Building2 className="h-4 w-4" />
        </div>
        <div className="leading-tight">
          <span className="text-sm font-semibold tracking-tight text-gray-900">LeaveFlow</span>
          <span className="block text-[11px] text-gray-500">Acme Corp HR</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-0.5 px-3 py-4">
        <p className="px-2.5 pb-2 text-[11px] font-medium uppercase tracking-wider text-gray-400">
          {role === "hr" ? "HR Administration" : role === "manager" ? "Manager Workspace" : "Employee Workspace"}
        </p>
        {items.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-sm font-medium transition-colors cursor-pointer ${
                active
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <span className={active ? "text-indigo-600" : "text-gray-400"}>{item.icon}</span>
                {item.label}
              </span>
              {item.badgeCount !== undefined && item.badgeCount > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                    active ? "bg-indigo-100 text-indigo-700" : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {item.badgeCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer: Current User + Reset Demo */}
      <div className="border-t border-gray-200 p-3 space-y-2.5">
        <div className="flex items-center gap-2.5 px-1.5">
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${currentUser.avatarColor}`}
          >
            {currentUser.avatarInitials}
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-gray-900">{currentUser.name}</p>
            <p className="truncate text-[11px] text-gray-500">{currentUser.designation}</p>
          </div>
        </div>
        <button
          onClick={resetDemoData}
          className="flex w-full items-center justify-center gap-1.5 rounded-md border border-gray-200 bg-gray-50 px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Demo Data
        </button>
      </div>
    </aside>
  );
}
