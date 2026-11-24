"use client";

import React, { useState } from "react";
import { useLeave } from "@/context/LeaveContext";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { LeaveApplicationForm } from "@/components/leave/LeaveApplicationForm";
import { EmployeeDashboard } from "@/components/views/employee/EmployeeDashboard";
import { MyApplicationsView } from "@/components/views/employee/MyApplicationsView";
import { LeaveHistoryView } from "@/components/views/employee/LeaveHistoryView";
import { ManagerDashboard } from "@/components/views/manager/ManagerDashboard";
import { TeamApplicationsView } from "@/components/views/manager/TeamApplicationsView";
import { TeamAvailabilityView } from "@/components/views/manager/TeamAvailabilityView";
import { HRDashboard } from "@/components/views/hr/HRDashboard";
import { AllApplicationsView } from "@/components/views/hr/AllApplicationsView";
import { EmployeeManagementView } from "@/components/views/hr/EmployeeManagementView";
import { LeaveRecordsView } from "@/components/views/hr/LeaveRecordsView";
import { BalanceCards } from "@/components/leave/BalanceCards";

export default function HomePage() {
  const { role, activeTab, setActiveTab, currentUser } = useLeave();
  const [myLeaveSubTab, setMyLeaveSubTab] = useState<"apply" | "applications">("apply");

  const renderContent = () => {
    // Employee Role
    if (role === "employee") {
      switch (activeTab) {
        case "apply":
          return (
            <div className="space-y-5 max-w-4xl">
              <div>
                <h1 className="text-xl font-semibold tracking-tight text-gray-900">
                  Apply for Leave
                </h1>
                <p className="mt-0.5 text-sm text-gray-500">
                  Submit a new leave request. Your details and available balances are pre-filled.
                </p>
              </div>
              <LeaveApplicationForm onSuccess={() => setActiveTab("my-applications")} />
            </div>
          );
        case "my-applications":
          return <MyApplicationsView />;
        case "history":
          return <LeaveHistoryView />;
        default:
          return <EmployeeDashboard />;
      }
    }

    // Shared "My Leave" workspace for Manager & HR
    if (activeTab === "my-leave") {
      return (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-gray-900">My Leave</h1>
              <p className="mt-0.5 text-sm text-gray-500">
                Apply for your own leave and track your personal applications.
              </p>
            </div>
            <div className="inline-flex rounded-lg border border-gray-200 bg-white p-0.5">
              <button
                onClick={() => setMyLeaveSubTab("apply")}
                className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  myLeaveSubTab === "apply"
                    ? "bg-indigo-600 text-white"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Apply for Leave
              </button>
              <button
                onClick={() => setMyLeaveSubTab("applications")}
                className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  myLeaveSubTab === "applications"
                    ? "bg-indigo-600 text-white"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                My Applications
              </button>
            </div>
          </div>

          <BalanceCards employee={currentUser} />

          {myLeaveSubTab === "apply" ? (
            <div className="max-w-4xl">
              <LeaveApplicationForm onSuccess={() => setMyLeaveSubTab("applications")} />
            </div>
          ) : (
            <MyApplicationsView onApplyClick={() => setMyLeaveSubTab("apply")} />
          )}
        </div>
      );
    }

    // Manager Role
    if (role === "manager") {
      switch (activeTab) {
        case "team-applications":
          return <TeamApplicationsView />;
        case "team-availability":
          return <TeamAvailabilityView />;
        default:
          return <ManagerDashboard />;
      }
    }

    // HR Administrator Role
    switch (activeTab) {
      case "all-applications":
        return <AllApplicationsView />;
      case "employees":
        return <EmployeeManagementView />;
      case "leave-records":
        return <LeaveRecordsView />;
      default:
        return <HRDashboard />;
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F9FAFB]">
      <Sidebar />
      <div className="flex flex-1 flex-col min-w-0">
        <Topbar />
        <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
