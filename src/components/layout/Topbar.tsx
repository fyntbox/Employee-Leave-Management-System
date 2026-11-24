"use client";

import React, { useState } from "react";
import { useLeave } from "@/context/LeaveContext";
import { Role } from "@/types/leave";
import { Bell, Check, FilePlus2, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/Primitives";
import { formatTimestamp } from "@/utils/leaveUtils";

const ROLES: { id: Role; label: string }[] = [
  { id: "employee", label: "Employee" },
  { id: "manager", label: "Manager" },
  { id: "hr", label: "HR Admin" },
];

export function Topbar() {
  const {
    role,
    setRole,
    setActiveTab,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useLeave();
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleQuickApply = () => {
    setActiveTab(role === "employee" ? "apply" : "my-leave");
  };

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-gray-200 bg-white px-4 md:px-6">
      {/* Left: Mobile menu + Demo Role Switcher */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="md:hidden rounded-md p-1.5 text-gray-500 hover:bg-gray-100"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        <div className="flex items-center gap-2">
          <span className="hidden sm:inline text-xs font-medium text-gray-500">Demo View:</span>
          <div className="inline-flex rounded-lg border border-gray-200 bg-gray-100/80 p-0.5">
            {ROLES.map((r) => {
              const active = role === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => setRole(r.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-all cursor-pointer ${
                    active
                      ? "bg-white text-indigo-700 shadow-xs"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  {r.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: Quick Apply + Notifications */}
      <div className="flex items-center gap-2.5">
        <Button size="sm" onClick={handleQuickApply}>
          <FilePlus2 className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Apply for Leave</span>
          <span className="sm:hidden">Apply</span>
        </Button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setNotifOpen((v) => !v)}
            className="relative rounded-md border border-gray-200 bg-white p-2 text-gray-600 hover:bg-gray-50 hover:text-gray-900 cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] font-semibold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setNotifOpen(false)} />
              <div className="absolute right-0 z-20 mt-2 w-80 sm:w-96 rounded-xl border border-gray-200 bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
                  <span className="text-sm font-semibold text-gray-900">Notifications</span>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllNotificationsRead}
                      className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
                    >
                      <Check className="h-3 w-3" />
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto divide-y divide-gray-100">
                  {notifications.length === 0 ? (
                    <p className="py-8 text-center text-xs text-gray-500">No notifications yet.</p>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => markNotificationRead(n.id)}
                        className={`px-4 py-3 text-xs transition-colors cursor-pointer hover:bg-gray-50 ${
                          !n.read ? "bg-indigo-50/40" : ""
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-medium text-gray-900">{n.title}</p>
                          {!n.read && (
                            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-indigo-600" />
                          )}
                        </div>
                        <p className="mt-0.5 text-gray-600 leading-relaxed">{n.message}</p>
                        <p className="mt-1 text-[11px] text-gray-400">
                          {formatTimestamp(n.createdAt)}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-x-0 top-14 z-30 border-b border-gray-200 bg-white p-3 shadow-lg md:hidden">
          <div className="flex flex-wrap gap-1.5">
            {role === "employee" && (
              <>
                <MobileNavBtn label="Dashboard" onClick={() => { setActiveTab("dashboard"); setMobileMenuOpen(false); }} />
                <MobileNavBtn label="Apply for Leave" onClick={() => { setActiveTab("apply"); setMobileMenuOpen(false); }} />
                <MobileNavBtn label="My Applications" onClick={() => { setActiveTab("my-applications"); setMobileMenuOpen(false); }} />
                <MobileNavBtn label="Balance & History" onClick={() => { setActiveTab("history"); setMobileMenuOpen(false); }} />
              </>
            )}
            {role === "manager" && (
              <>
                <MobileNavBtn label="Dashboard" onClick={() => { setActiveTab("dashboard"); setMobileMenuOpen(false); }} />
                <MobileNavBtn label="My Leave" onClick={() => { setActiveTab("my-leave"); setMobileMenuOpen(false); }} />
                <MobileNavBtn label="Team Applications" onClick={() => { setActiveTab("team-applications"); setMobileMenuOpen(false); }} />
                <MobileNavBtn label="Team Availability" onClick={() => { setActiveTab("team-availability"); setMobileMenuOpen(false); }} />
              </>
            )}
            {role === "hr" && (
              <>
                <MobileNavBtn label="Dashboard" onClick={() => { setActiveTab("dashboard"); setMobileMenuOpen(false); }} />
                <MobileNavBtn label="My Leave" onClick={() => { setActiveTab("my-leave"); setMobileMenuOpen(false); }} />
                <MobileNavBtn label="Leave Applications" onClick={() => { setActiveTab("all-applications"); setMobileMenuOpen(false); }} />
                <MobileNavBtn label="Employees" onClick={() => { setActiveTab("employees"); setMobileMenuOpen(false); }} />
                <MobileNavBtn label="Leave Records" onClick={() => { setActiveTab("leave-records"); setMobileMenuOpen(false); }} />
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

function MobileNavBtn({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="rounded-md border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-indigo-50 hover:text-indigo-700"
    >
      {label}
    </button>
  );
}
