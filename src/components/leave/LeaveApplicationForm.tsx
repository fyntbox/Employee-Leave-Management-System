"use client";

import React, { useMemo, useState } from "react";
import { useLeave } from "@/context/LeaveContext";
import { LeaveType } from "@/types/leave";
import {
  calculateBusinessDays,
  findEmployeeOverlaps,
  findTeamConflicts,
  formatDateRange,
  getAvailableBalance,
  LEAVE_TYPE_LABELS,
} from "@/utils/leaveUtils";
import { AlertBanner, Button, Card, ConfirmDialog } from "@/components/ui/Primitives";
import { Calendar, FileText, Paperclip, Upload, X } from "lucide-react";

export function LeaveApplicationForm({ onSuccess }: { onSuccess?: () => void }) {
  const { currentUser, employees, requests, getEmployee, submitLeaveRequest } = useLeave();
  const manager = getEmployee(currentUser.managerId);

  const [leaveType, setLeaveType] = useState<LeaveType>("casual");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");
  const [documentName, setDocumentName] = useState<string>("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submittedError, setSubmittedError] = useState<string | null>(null);

  const totalDays = useMemo(
    () => calculateBusinessDays(startDate, endDate),
    [startDate, endDate]
  );

  const availableBalance = getAvailableBalance(currentUser, leaveType);

  const remainingBalance = useMemo(() => {
    if (availableBalance === null) return null;
    if (totalDays <= 0) return availableBalance;
    return availableBalance - totalDays;
  }, [availableBalance, totalDays]);

  const employeeOverlaps = useMemo(
    () => findEmployeeOverlaps(currentUser.id, startDate, endDate, requests),
    [currentUser.id, startDate, endDate, requests]
  );

  const teamConflicts = useMemo(
    () => findTeamConflicts(currentUser, startDate, endDate, requests, employees),
    [currentUser, startDate, endDate, requests, employees]
  );

  const validationError = useMemo(() => {
    if (!startDate || !endDate) return null;
    if (totalDays < 0) return "End date cannot be earlier than start date.";
    if (totalDays === 0) return "Selected dates only fall on weekends (0 business days).";
    if (availableBalance !== null && totalDays > availableBalance) {
      return `Insufficient ${LEAVE_TYPE_LABELS[leaveType]} balance. You requested ${totalDays} day(s), but only ${availableBalance} day(s) are available.`;
    }
    if (employeeOverlaps.length > 0) {
      const c = employeeOverlaps[0];
      return `You already have a ${c.status} leave request (${formatDateRange(
        c.startDate,
        c.endDate
      )}) overlapping these dates.`;
    }
    return null;
  }, [startDate, endDate, totalDays, availableBalance, leaveType, employeeOverlaps]);

  const canSubmit =
    Boolean(startDate && endDate && reason.trim()) &&
    totalDays > 0 &&
    !validationError;

  const handleOpenConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedError(null);
    if (!startDate || !endDate || !reason.trim()) {
      setSubmittedError("Please complete all required fields before submitting.");
      return;
    }
    if (validationError) {
      setSubmittedError(validationError);
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmSubmit = () => {
    const res = submitLeaveRequest({
      leaveType,
      startDate,
      endDate,
      reason,
      documentName: documentName || undefined,
    });
    setConfirmOpen(false);
    if (!res.ok) {
      setSubmittedError(res.error ?? "Unable to submit request.");
      return;
    }
    setStartDate("");
    setEndDate("");
    setReason("");
    setDocumentName("");
    setSubmittedError(null);
    onSuccess?.();
  };

  const handleReset = () => {
    setLeaveType("casual");
    setStartDate("");
    setEndDate("");
    setReason("");
    setDocumentName("");
    setSubmittedError(null);
  };

  return (
    <form onSubmit={handleOpenConfirm} className="space-y-5">
      {/* Auto-filled Employee Information */}
      <Card className="p-5">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Employee Information</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 text-xs">
          <InfoField label="Employee Name" value={currentUser.name} />
          <InfoField label="Employee ID" value={currentUser.employeeCode} mono />
          <InfoField label="Department" value={currentUser.department} />
          <InfoField label="Designation" value={currentUser.designation} />
          <InfoField
            label="Reporting Manager"
            value={manager ? manager.name : "HR Administration"}
          />
        </div>
      </Card>

      {/* Leave Details */}
      <Card className="p-5 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-900">Leave Details</h3>
          <span className="text-xs text-gray-500">Weekends (Sat & Sun) are automatically excluded</span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Leave Type */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1.5">
              Leave Type <span className="text-rose-500">*</span>
            </label>
            <select
              value={leaveType}
              onChange={(e) => setLeaveType(e.target.value as LeaveType)}
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="casual">Casual Leave ({currentUser.balances.casual} days left)</option>
              <option value="sick">Sick Leave ({currentUser.balances.sick} days left)</option>
              <option value="earned">Earned Leave ({currentUser.balances.earned} days left)</option>
              <option value="unpaid">Unpaid Leave (No balance cap)</option>
            </select>
          </div>

          {/* Available Balance */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1.5">
              Available Leave Balance
            </label>
            <div className="flex h-[38px] items-center justify-between rounded-md border border-gray-200 bg-gray-50 px-3 text-sm tabular-nums">
              <span className="font-medium text-gray-900">
                {availableBalance !== null ? `${availableBalance} days` : "Unlimited (Unpaid)"}
              </span>
              {remainingBalance !== null && totalDays > 0 && (
                <span
                  className={`text-xs font-medium ${
                    remainingBalance < 0 ? "text-rose-600" : "text-emerald-700"
                  }`}
                >
                  Remaining after request: {remainingBalance}d
                </span>
              )}
            </div>
          </div>

          {/* Start Date */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1.5">
              Start Date <span className="text-rose-500">*</span>
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                if (!endDate) setEndDate(e.target.value);
              }}
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          {/* End Date */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1.5">
              End Date <span className="text-rose-500">*</span>
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>

        {/* Live Calculation Summary Bar */}
        {startDate && endDate && totalDays > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-indigo-100 bg-indigo-50/60 px-4 py-3 text-xs">
            <div className="flex items-center gap-2 text-indigo-900">
              <Calendar className="h-4 w-4 text-indigo-600" />
              <span>
                <strong>{totalDays}</strong> business {totalDays === 1 ? "day" : "days"} selected (
                {formatDateRange(startDate, endDate)})
              </span>
            </div>
            {remainingBalance !== null && (
              <span className="font-medium text-indigo-800 tabular-nums">
                Balance after approval: <strong>{Math.max(0, remainingBalance)}</strong> days
              </span>
            )}
          </div>
        )}

        {/* Validation Errors */}
        {(validationError || submittedError) && (
          <AlertBanner variant="error" title="Cannot submit leave request">
            {validationError ?? submittedError}
          </AlertBanner>
        )}

        {/* Team Conflict Warning (Non-blocking) */}
        {!validationError && teamConflicts.length > 0 && (
          <AlertBanner variant="warning" title="Team availability overlap">
            {teamConflicts.length === 1 ? (
              <span>
                <strong>{teamConflicts[0].teammate.name}</strong> already has{" "}
                {teamConflicts[0].request.status} leave on{" "}
                {formatDateRange(
                  teamConflicts[0].request.startDate,
                  teamConflicts[0].request.endDate
                )}
                . You can still submit, and your manager will be notified.
              </span>
            ) : (
              <span>
                <strong>{teamConflicts.length} teammates</strong> (
                {teamConflicts.map((c) => c.teammate.name).join(", ")}) have overlapping leave
                during these dates. You can still submit, and your manager will review team
                coverage.
              </span>
            )}
          </AlertBanner>
        )}

        {/* Reason */}
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1.5">
            Reason for Leave <span className="text-rose-500">*</span>
          </label>
          <textarea
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Briefly describe the reason for your leave request..."
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        {/* Supporting Document */}
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1.5">
            Supporting Document <span className="text-gray-400 font-normal">(optional)</span>
          </label>
          {documentName ? (
            <div className="flex items-center justify-between rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-xs">
              <span className="flex items-center gap-2 text-gray-700 font-medium">
                <Paperclip className="h-3.5 w-3.5 text-indigo-600" />
                {documentName}
              </span>
              <button
                type="button"
                onClick={() => setDocumentName("")}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-gray-300 bg-gray-50/50 px-4 py-3 text-xs text-gray-600 hover:border-indigo-400 hover:bg-indigo-50/30 transition-colors">
              <Upload className="h-3.5 w-3.5 text-gray-400" />
              <span>Attach medical certificate or supporting file (PDF, JPG, PNG)</span>
              <input
                type="file"
                className="hidden"
                accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setDocumentName(file.name);
                }}
              />
            </label>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2.5 border-t border-gray-100 pt-4">
          <Button type="button" variant="secondary" onClick={handleReset}>
            Cancel
          </Button>
          <Button type="submit" disabled={!canSubmit}>
            <FileText className="h-4 w-4" />
            Submit Application
          </Button>
        </div>
      </Card>

      {/* Submit Confirmation Dialog */}
      <ConfirmDialog
        open={confirmOpen}
        title="Submit leave application?"
        description={`You are applying for ${totalDays} business day(s) of ${
          LEAVE_TYPE_LABELS[leaveType]
        } from ${formatDateRange(startDate, endDate)}.`}
        confirmLabel="Confirm & Submit"
        onConfirm={handleConfirmSubmit}
        onCancel={() => setConfirmOpen(false)}
      >
        <div className="rounded-lg bg-gray-50 border border-gray-200 p-3 text-xs space-y-1.5 text-gray-700">
          <div className="flex justify-between">
            <span className="text-gray-500">Approver</span>
            <span className="font-medium">{manager ? manager.name : "HR Administration"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Total Leave Days</span>
            <span className="font-medium tabular-nums">{totalDays} days</span>
          </div>
          {remainingBalance !== null && (
            <div className="flex justify-between">
              <span className="text-gray-500">Remaining Balance</span>
              <span className="font-medium tabular-nums">{remainingBalance} days</span>
            </div>
          )}
        </div>
      </ConfirmDialog>
    </form>
  );
}

function InfoField({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="rounded-md border border-gray-100 bg-gray-50/70 px-3 py-2">
      <p className="text-[11px] text-gray-500">{label}</p>
      <p className={`mt-0.5 font-medium text-gray-900 truncate ${mono ? "font-mono" : ""}`}>
        {value}
      </p>
    </div>
  );
}
