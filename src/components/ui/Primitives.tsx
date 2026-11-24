"use client";

import React from "react";
import { LeaveStatus, LeaveType } from "@/types/leave";
import { LEAVE_TYPE_LABELS } from "@/utils/leaveUtils";
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from "lucide-react";

/* ---------------- Button ---------------- */
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "ghost" | "success";
  size?: "sm" | "md" | "lg";
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-1.5 font-medium rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/30 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer";

  const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
    primary: "bg-indigo-600 text-white hover:bg-indigo-700 shadow-xs",
    secondary: "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 shadow-xs",
    danger: "bg-rose-600 text-white hover:bg-rose-700 shadow-xs",
    success: "bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs",
    ghost: "bg-transparent text-gray-600 hover:bg-gray-100 hover:text-gray-900",
  };

  const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
    sm: "text-xs px-2.5 py-1.5",
    md: "text-sm px-3.5 py-2",
    lg: "text-sm px-4 py-2.5",
  };

  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  );
}

/* ---------------- Card ---------------- */
export function Card({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`rounded-lg border border-gray-200 bg-white shadow-xs ${className}`}>
      {children}
    </div>
  );
}

/* ---------------- Status Badge ---------------- */
const STATUS_STYLES: Record<LeaveStatus, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rejected: "bg-rose-50 text-rose-700 border-rose-200",
  recalled: "bg-slate-100 text-slate-600 border-slate-200",
  cancelled: "bg-slate-100 text-slate-600 border-slate-200",
};

const STATUS_DOT: Record<LeaveStatus, string> = {
  pending: "bg-amber-500",
  approved: "bg-emerald-500",
  rejected: "bg-rose-500",
  recalled: "bg-slate-400",
  cancelled: "bg-slate-400",
};

export function StatusBadge({ status }: { status: LeaveStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${STATUS_STYLES[status]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[status]}`} />
      {status}
    </span>
  );
}

/* ---------------- Leave Type Badge ---------------- */
const TYPE_STYLES: Record<LeaveType, string> = {
  casual: "bg-indigo-50 text-indigo-700 border-indigo-200",
  sick: "bg-sky-50 text-sky-700 border-sky-200",
  earned: "bg-violet-50 text-violet-700 border-violet-200",
  unpaid: "bg-gray-100 text-gray-700 border-gray-200",
};

export function LeaveTypeBadge({ type }: { type: LeaveType }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${TYPE_STYLES[type]}`}
    >
      {LEAVE_TYPE_LABELS[type]}
    </span>
  );
}

/* ---------------- Alert Banner ---------------- */
export function AlertBanner({
  variant = "info",
  title,
  children,
}: {
  variant?: "error" | "warning" | "info" | "success";
  title?: string;
  children: React.ReactNode;
}) {
  const styles = {
    error: "bg-rose-50 border-rose-200 text-rose-800",
    warning: "bg-amber-50 border-amber-200 text-amber-800",
    info: "bg-indigo-50 border-indigo-200 text-indigo-800",
    success: "bg-emerald-50 border-emerald-200 text-emerald-800",
  };
  const icons = {
    error: <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />,
    warning: <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />,
    info: <Info className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />,
    success: <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />,
  };

  return (
    <div className={`flex items-start gap-2.5 rounded-lg border p-3 text-sm ${styles[variant]}`}>
      {icons[variant]}
      <div className="flex-1 min-w-0">
        {title && <p className="font-medium">{title}</p>}
        <div className={title ? "mt-0.5 text-xs opacity-90" : "text-xs"}>{children}</div>
      </div>
    </div>
  );
}

/* ---------------- Empty State ---------------- */
export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-100 text-gray-500 mb-3">
        {icon}
      </div>
      <h3 className="text-sm font-medium text-gray-900">{title}</h3>
      <p className="mt-1 text-xs text-gray-500 max-w-sm">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/* ---------------- Confirm Dialog ---------------- */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  confirmVariant = "primary",
  onConfirm,
  onCancel,
  children,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  confirmVariant?: "primary" | "danger" | "success";
  onConfirm: () => void;
  onCancel: () => void;
  children?: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 backdrop-blur-[1px] p-4">
      <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white shadow-xl">
        <div className="flex items-start justify-between p-5 pb-3">
          <div>
            <h3 className="text-base font-semibold text-gray-900">{title}</h3>
            <p className="mt-1 text-sm text-gray-500">{description}</p>
          </div>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600 p-1 rounded-md cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children && <div className="px-5 py-2">{children}</div>}
        <div className="flex items-center justify-end gap-2 border-t border-gray-100 px-5 py-3.5 mt-2">
          <Button variant="secondary" size="sm" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant={confirmVariant} size="sm" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Slide-over Drawer ---------------- */
export function Drawer({
  open,
  title,
  subtitle,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-gray-900/30 backdrop-blur-[1px]">
      <div className="fixed inset-0" onClick={onClose} />
      <div className="relative z-10 flex h-full w-full max-w-lg flex-col bg-white shadow-2xl border-l border-gray-200">
        <div className="flex items-start justify-between border-b border-gray-200 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-gray-900">{title}</h2>
            {subtitle && <p className="mt-0.5 text-xs text-gray-500">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
}
