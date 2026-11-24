"use client";

import React from "react";
import { Employee } from "@/types/leave";
import { Card } from "@/components/ui/Primitives";
import { Briefcase, HeartPulse, Sun, Wallet } from "lucide-react";

export function BalanceCards({ employee }: { employee: Employee }) {
  const items = [
    {
      label: "Casual Leave",
      available: employee.balances.casual,
      total: employee.entitlements.casual,
      icon: <Sun className="h-4 w-4 text-indigo-600" />,
      bg: "bg-indigo-50",
    },
    {
      label: "Sick Leave",
      available: employee.balances.sick,
      total: employee.entitlements.sick,
      icon: <HeartPulse className="h-4 w-4 text-sky-600" />,
      bg: "bg-sky-50",
    },
    {
      label: "Earned Leave",
      available: employee.balances.earned,
      total: employee.entitlements.earned,
      icon: <Briefcase className="h-4 w-4 text-violet-600" />,
      bg: "bg-violet-50",
    },
    {
      label: "Unpaid Leave Used",
      available: employee.balances.unpaidUsed,
      total: null,
      icon: <Wallet className="h-4 w-4 text-gray-600" />,
      bg: "bg-gray-100",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <Card key={item.label} className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">{item.label}</span>
            <div className={`flex h-7 w-7 items-center justify-center rounded-md ${item.bg}`}>
              {item.icon}
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-1.5 tabular-nums">
            <span className="text-2xl font-semibold text-gray-900">{item.available}</span>
            <span className="text-xs text-gray-500">
              {item.total !== null ? `/ ${item.total} days left` : "days taken"}
            </span>
          </div>
          {item.total !== null && (
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all"
                style={{ width: `${Math.min(100, Math.round((item.available / item.total) * 100))}%` }}
              />
            </div>
          )}
        </Card>
      ))}
    </div>
  );
}
