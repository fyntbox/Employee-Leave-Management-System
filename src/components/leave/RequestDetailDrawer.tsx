"use client";

import React, { useState } from "react";
import { LeaveRequest } from "@/types/leave";
import { useLeave } from "@/context/LeaveContext";
import {
  findTeamConflicts,
  formatDateRange,
  formatTimestamp,
  LEAVE_TYPE_LABELS,
} from "@/utils/leaveUtils";
import {
  AlertBanner,
  Button,
  ConfirmDialog,
  Drawer,
  LeaveTypeBadge,
  StatusBadge,
} from "@/components/ui/Primitives";
import { Check, Paperclip, Undo2, X, XCircle } from "lucide-react";

export function RequestDetailDrawer({
  request,
  onClose,
}: {
  request: LeaveRequest | null;
  onClose: () => void;
}) {
  const {
    currentUser,
    employees,
    requests,
    getEmployee,
    recallLeaveRequest,
    cancelApprovedLeave,
    approveLeaveRequest,
    rejectLeaveRequest,
  } = useLeave();

  const [actionModal, setActionModal] = useState<
    null | "recall" | "cancel" | "approve" | "reject"
  >(null);
  const [comment, setComment] = useState("");

  if (!request) return null;

  const employee = getEmployee(request.employeeId);
  const approver = getEmployee(request.approverId);
  const isOwner = request.employeeId === currentUser.id;
  const isAssignedApprover = request.approverId === currentUser.id;

  const teamConflicts = employee
    ? findTeamConflicts(employee, request.startDate, request.endDate, requests, employees, request.id)
    : [];

  const handleConfirmAction = () => {
    if (actionModal === "recall") {
      recallLeaveRequest(request.id);
    } else if (actionModal === "cancel") {
      cancelApprovedLeave(request.id);
    } else if (actionModal === "approve") {
      approveLeaveRequest(request.id, comment);
    } else if (actionModal === "reject") {
      rejectLeaveRequest(request.id, comment);
    }
    setActionModal(null);
    setComment("");
    onClose();
  };

  return (
    <>
      <Drawer
        open={Boolean(request)}
        onClose={onClose}
        title={`Leave Request ${request.id}`}
        subtitle={`Submitted ${formatTimestamp(request.createdAt)}`}
      >
        <div className="space-y-5">
          {/* Status & Type */}
          <div className="flex items-center justify-between">
            <LeaveTypeBadge type={request.leaveType} />
            <StatusBadge status={request.status} />
          </div>

          {/* Employee Summary */}
          {employee && (
            <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50/70 p-3.5">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${employee.avatarColor}`}
              >
                {employee.avatarInitials}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-900">{employee.name}</p>
                <p className="text-xs text-gray-500">
                  {employee.designation} · {employee.department} · {employee.employeeCode}
                </p>
              </div>
            </div>
          )}

          {/* Team Conflict Warning for Approvers */}
          {request.status === "pending" && teamConflicts.length > 0 && (
            <AlertBanner variant="warning" title="Team availability overlap">
              {teamConflicts.map((c) => (
                <div key={c.request.id}>
                  <strong>{c.teammate.name}</strong> ({c.request.status}) —{" "}
                  {formatDateRange(c.request.startDate, c.request.endDate)}
                </div>
              ))}
            </AlertBanner>
          )}

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <DetailBox label="Date Range" value={formatDateRange(request.startDate, request.endDate)} />
            <DetailBox
              label="Total Business Days"
              value={`${request.totalDays} ${request.totalDays === 1 ? "day" : "days"}`}
            />
            <DetailBox label="Assigned Approver" value={approver?.name ?? "HR Admin"} />
            <DetailBox label="Last Updated" value={formatTimestamp(request.updatedAt)} />
          </div>

          {/* Reason */}
          <div>
            <p className="text-xs font-medium text-gray-500 mb-1">Reason for Leave</p>
            <p className="rounded-lg border border-gray-200 bg-white p-3 text-sm text-gray-800 leading-relaxed">
              {request.reason}
            </p>
          </div>

          {/* Attachment */}
          {request.documentName && (
            <div>
              <p className="text-xs font-medium text-gray-500 mb-1">Supporting Document</p>
              <div className="inline-flex items-center gap-2 rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-medium text-gray-700">
                <Paperclip className="h-3.5 w-3.5 text-indigo-600" />
                {request.documentName}
              </div>
            </div>
          )}

          {/* Approver Feedback */}
          {request.approverComment && (
            <div>
              <p className="text-xs font-medium text-gray-500 mb-1">Approver Feedback</p>
              <div className="rounded-lg border border-indigo-100 bg-indigo-50/50 p-3 text-sm text-gray-800">
                {request.approverComment}
              </div>
            </div>
          )}

          {/* Permission Notice if non-approver views another's pending request */}
          {request.status === "pending" && !isOwner && !isAssignedApprover && (
            <AlertBanner variant="info" title="View-only access">
              This request is assigned to <strong>{approver?.name ?? "another manager"}</strong>. Only
              the assigned approver can approve or reject it.
            </AlertBanner>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2 border-t border-gray-200 pt-4">
            {isAssignedApprover && request.status === "pending" && (
              <>
                <Button variant="success" size="sm" onClick={() => setActionModal("approve")}>
                  <Check className="h-3.5 w-3.5" />
                  Approve Request
                </Button>
                <Button variant="danger" size="sm" onClick={() => setActionModal("reject")}>
                  <X className="h-3.5 w-3.5" />
                  Reject Request
                </Button>
              </>
            )}

            {isOwner && request.status === "pending" && (
              <Button variant="secondary" size="sm" onClick={() => setActionModal("recall")}>
                <Undo2 className="h-3.5 w-3.5" />
                Recall Pending Request
              </Button>
            )}

            {isOwner && request.status === "approved" && (
              <Button variant="secondary" size="sm" onClick={() => setActionModal("cancel")}>
                <XCircle className="h-3.5 w-3.5 text-rose-600" />
                Cancel Approved Leave
              </Button>
            )}
          </div>
        </div>
      </Drawer>

      {/* Action Confirmation Dialogs */}
      <ConfirmDialog
        open={actionModal === "recall"}
        title="Recall pending request?"
        description={`Withdraw your ${LEAVE_TYPE_LABELS[request.leaveType]} request for ${formatDateRange(
          request.startDate,
          request.endDate
        )}?`}
        confirmLabel="Yes, Recall Request"
        onConfirm={handleConfirmAction}
        onCancel={() => setActionModal(null)}
      />

      <ConfirmDialog
        open={actionModal === "cancel"}
        title="Cancel approved leave?"
        description={`Cancelling this approved leave will restore ${request.totalDays} day(s) to your ${LEAVE_TYPE_LABELS[request.leaveType]} balance and notify your approver.`}
        confirmLabel="Yes, Cancel Leave"
        confirmVariant="danger"
        onConfirm={handleConfirmAction}
        onCancel={() => setActionModal(null)}
      />

      <ConfirmDialog
        open={actionModal === "approve"}
        title="Approve leave request?"
        description={`Approve ${employee?.name}'s ${request.totalDays}-day ${LEAVE_TYPE_LABELS[request.leaveType]} (${formatDateRange(
          request.startDate,
          request.endDate
        )})?`}
        confirmLabel="Approve"
        confirmVariant="success"
        onConfirm={handleConfirmAction}
        onCancel={() => {
          setActionModal(null);
          setComment("");
        }}
      >
        <textarea
          rows={2}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Add an optional note for the employee..."
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        />
      </ConfirmDialog>

      <ConfirmDialog
        open={actionModal === "reject"}
        title="Reject leave request?"
        description={`Reject ${employee?.name}'s ${request.totalDays}-day ${LEAVE_TYPE_LABELS[request.leaveType]} (${formatDateRange(
          request.startDate,
          request.endDate
        )})?`}
        confirmLabel="Reject Request"
        confirmVariant="danger"
        onConfirm={handleConfirmAction}
        onCancel={() => {
          setActionModal(null);
          setComment("");
        }}
      >
        <textarea
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Provide a reason or feedback for rejecting this request..."
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        />
      </ConfirmDialog>
    </>
  );
}

function DetailBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-gray-100 bg-gray-50/70 p-2.5">
      <p className="text-[11px] text-gray-500">{label}</p>
      <p className="mt-0.5 font-medium text-gray-900">{value}</p>
    </div>
  );
}
