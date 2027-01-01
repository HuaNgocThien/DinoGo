// Pure TypeScript domain module — DO NOT import React or Firebase SDK here.
import type { BookingStatus, UserRole } from "../types";
import { canUserCancelConfirmedBooking } from "./dateUtils";

export type SlotEffect = "keep" | "release";

export interface TransitionCheckResult {
  allowed: boolean;
  reason?: string;
  slotEffect: SlotEffect;
}

export interface BookingTransitionContext {
  from: BookingStatus;
  to: BookingStatus;
  role: UserRole;
  /** Required when a `user` attempts `confirmed -> cancelled` (unless `canCancelConfirmed` is provided). */
  startDate?: string;
  /** Reference time for deterministic 24h cancellation checks. Defaults to `new Date()`. */
  now?: Date;
  /** Optional pre-evaluated override for 24h cancellation eligibility. */
  canCancelConfirmed?: boolean;
  /** Optional operational car check when Admin confirms a `pending` booking. */
  isCarActive?: boolean;
}

const TERMINAL_STATUSES: readonly BookingStatus[] = [
  "completed",
  "rejected",
  "cancelled",
];

export function isTerminalBookingStatus(status: BookingStatus): boolean {
  return TERMINAL_STATUSES.includes(status);
}

/**
 * Returns true if transitioning to `nextStatus` must atomically delete all `car_slots`
 * inside the same Firestore Transaction.
 */
export function requiresSlotRelease(nextStatus: BookingStatus): boolean {
  return nextStatus === "rejected" || nextStatus === "cancelled";
}

/**
 * Evaluates whether a booking status transition is permitted under the DinoGo State Machine.
 */
export function canTransitionBooking(
  context: BookingTransitionContext,
): TransitionCheckResult {
  const { from, to, role, startDate, now, canCancelConfirmed, isCarActive } =
    context;
  const slotEffect: SlotEffect = requiresSlotRelease(to) ? "release" : "keep";

  if (from === to) {
    return {
      allowed: false,
      reason: "Đơn thuê đã ở trạng thái này.",
      slotEffect: "keep",
    };
  }

  if (isTerminalBookingStatus(from)) {
    return {
      allowed: false,
      reason: "Không thể thay đổi trạng thái của đơn đã kết thúc hoặc đã hủy.",
      slotEffect: "keep",
    };
  }

  // pending -> confirmed (Admin only, car must still be active)
  if (from === "pending" && to === "confirmed") {
    if (role !== "admin") {
      return {
        allowed: false,
        reason: "Chỉ quản trị viên mới có quyền duyệt đơn thuê.",
        slotEffect: "keep",
      };
    }

    if (isCarActive === false) {
      return {
        allowed: false,
        reason: "Xe hiện không còn ở trạng thái hoạt động để duyệt đơn.",
        slotEffect: "keep",
      };
    }

    return { allowed: true, slotEffect: "keep" };
  }

  // pending -> rejected (Admin only, releases car_slots)
  if (from === "pending" && to === "rejected") {
    if (role !== "admin") {
      return {
        allowed: false,
        reason: "Chỉ quản trị viên mới có quyền từ chối đơn thuê.",
        slotEffect: "keep",
      };
    }

    return { allowed: true, slotEffect: "release" };
  }

  // pending -> cancelled (User only, free cancellation, releases car_slots)
  if (from === "pending" && to === "cancelled") {
    if (role !== "user") {
      return {
        allowed: false,
        reason:
          "Quản trị viên cần dùng thao tác Từ chối (rejected) với đơn đang chờ duyệt.",
        slotEffect: "keep",
      };
    }

    return { allowed: true, slotEffect: "release" };
  }

  // confirmed -> cancelled (Admin anytime; User only >= 24h before startDate)
  if (from === "confirmed" && to === "cancelled") {
    if (role === "admin") {
      return { allowed: true, slotEffect: "release" };
    }

    const eligible =
      canCancelConfirmed !== undefined
        ? canCancelConfirmed
        : startDate !== undefined
          ? canUserCancelConfirmedBooking(startDate, now)
          : false;

    if (!eligible) {
      return {
        allowed: false,
        reason:
          "Khách thuê chỉ được hủy đơn đã duyệt trước ngày nhận xe tối thiểu 24 giờ.",
        slotEffect: "keep",
      };
    }

    return { allowed: true, slotEffect: "release" };
  }

  // confirmed -> ongoing (Admin only, vehicle handed over)
  if (from === "confirmed" && to === "ongoing") {
    if (role !== "admin") {
      return {
        allowed: false,
        reason: "Chỉ quản trị viên mới có quyền xác nhận bàn giao xe.",
        slotEffect: "keep",
      };
    }

    return { allowed: true, slotEffect: "keep" };
  }

  // ongoing -> completed (Admin only, vehicle returned)
  if (from === "ongoing" && to === "completed") {
    if (role !== "admin") {
      return {
        allowed: false,
        reason: "Chỉ quản trị viên mới có quyền xác nhận hoàn trả xe.",
        slotEffect: "keep",
      };
    }

    return { allowed: true, slotEffect: "keep" };
  }

  return {
    allowed: false,
    reason: `Không thể chuyển trạng thái đơn từ "${from}" sang "${to}".`,
    slotEffect,
  };
}

const ALL_BOOKING_STATUSES: readonly BookingStatus[] = [
  "pending",
  "confirmed",
  "ongoing",
  "completed",
  "rejected",
  "cancelled",
];

/**
 * Returns all valid next statuses for a given booking status and actor role.
 */
export function getAvailableTransitions(
  from: BookingStatus,
  role: UserRole,
  options?: Omit<BookingTransitionContext, "from" | "to" | "role">,
): BookingStatus[] {
  return ALL_BOOKING_STATUSES.filter(
    (to) =>
      canTransitionBooking({
        from,
        to,
        role,
        ...options,
      }).allowed,
  );
}
