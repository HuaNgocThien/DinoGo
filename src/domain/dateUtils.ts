// Pure TypeScript domain module — DO NOT import React or Firebase SDK here.

export const MIN_RENTAL_DAYS = 1;
export const MAX_RENTAL_DAYS = 30;
export const FREE_CANCEL_HOURS_BEFORE_START = 24;

const ISO_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const MS_PER_HOUR = 60 * 60 * 1000;

export interface ParsedIsoDate {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
}

export type DateRangeErrorCode =
  | "INVALID_DATE_FORMAT"
  | "END_BEFORE_START"
  | "START_IN_PAST"
  | "EXCEEDS_MAX_DAYS";

export interface DateRangeValidationResult {
  valid: boolean;
  errorCode?: DateRangeErrorCode;
  message?: string;
  totalDays?: number;
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/**
 * Parses a strict YYYY-MM-DD calendar date and verifies it exists on the Gregorian calendar
 * (e.g., rejects 2026-02-30 or 2026-02-29, accepts leap year 2024-02-29).
 */
export function parseIsoDate(dateStr: string): ParsedIsoDate | null {
  const match = ISO_DATE_REGEX.exec(dateStr);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  const probe = new Date(Date.UTC(year, month - 1, day));
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() !== month - 1 ||
    probe.getUTCDate() !== day
  ) {
    return null;
  }

  return { year, month, day };
}

export function isValidIsoDate(dateStr: string): boolean {
  return parseIsoDate(dateStr) !== null;
}

/**
 * Formats a JS Date object into a local-timezone YYYY-MM-DD string
 * (avoids UTC drift from Date.prototype.toISOString in GMT+7).
 */
export function toLocalIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/**
 * Computes inclusive day count between two validated ISO dates.
 */
function countInclusiveDays(start: ParsedIsoDate, end: ParsedIsoDate): number {
  const startUtc = Date.UTC(start.year, start.month - 1, start.day);
  const endUtc = Date.UTC(end.year, end.month - 1, end.day);
  return Math.round((endUtc - startUtc) / MS_PER_DAY) + 1;
}

/**
 * Validates a rental date range under DinoGo rules:
 * - Strict YYYY-MM-DD calendar dates
 * - startDate <= endDate
 * - Optional check that startDate >= todayIso
 * - Inclusive duration within [1, 30] days
 */
export function validateDateRange(
  startDate: string,
  endDate: string,
  todayIso?: string,
): DateRangeValidationResult {
  const parsedStart = parseIsoDate(startDate);
  const parsedEnd = parseIsoDate(endDate);

  if (!parsedStart || !parsedEnd) {
    return {
      valid: false,
      errorCode: "INVALID_DATE_FORMAT",
      message: "Định dạng ngày không hợp lệ (yêu cầu YYYY-MM-DD).",
    };
  }

  if (todayIso !== undefined) {
    if (!isValidIsoDate(todayIso)) {
      return {
        valid: false,
        errorCode: "INVALID_DATE_FORMAT",
        message: "Ngày hiện tại không đúng định dạng YYYY-MM-DD.",
      };
    }

    if (startDate < todayIso) {
      return {
        valid: false,
        errorCode: "START_IN_PAST",
        message: "Ngày nhận xe không thể nằm trong quá khứ.",
      };
    }
  }

  if (endDate < startDate) {
    return {
      valid: false,
      errorCode: "END_BEFORE_START",
      message: "Ngày trả xe phải lớn hơn hoặc bằng ngày nhận xe.",
    };
  }

  const totalDays = countInclusiveDays(parsedStart, parsedEnd);

  if (totalDays > MAX_RENTAL_DAYS) {
    return {
      valid: false,
      errorCode: "EXCEEDS_MAX_DAYS",
      message: `Thời gian thuê mỗi đơn tối đa là ${MAX_RENTAL_DAYS} ngày.`,
    };
  }

  return {
    valid: true,
    totalDays,
  };
}

/**
 * Generates inclusive YYYY-MM-DD slot dates from startDate through endDate.
 * Example: ("2026-08-10", "2026-08-13") -> ["2026-08-10", "2026-08-11", "2026-08-12", "2026-08-13"].
 */
export function generateSlotDates(
  startDate: string,
  endDate: string,
): string[] {
  const validation = validateDateRange(startDate, endDate);
  if (!validation.valid || validation.totalDays === undefined) {
    throw new Error(validation.message ?? "Khoảng ngày thuê không hợp lệ.");
  }

  const parsedStart = parseIsoDate(startDate)!;
  const slots: string[] = [];

  for (let offset = 0; offset < validation.totalDays; offset += 1) {
    const current = new Date(
      Date.UTC(parsedStart.year, parsedStart.month - 1, parsedStart.day + offset),
    );
    slots.push(
      `${current.getUTCFullYear()}-${pad2(current.getUTCMonth() + 1)}-${pad2(current.getUTCDate())}`,
    );
  }

  return slots;
}

/**
 * Returns all dates from requestedSlots that already exist in bookedSlots.
 */
export function findConflictingDates(
  requestedSlots: readonly string[],
  bookedSlots: readonly string[],
): string[] {
  if (requestedSlots.length === 0 || bookedSlots.length === 0) {
    return [];
  }

  const bookedSet = new Set(bookedSlots);
  return requestedSlots.filter((date) => bookedSet.has(date));
}

/**
 * Returns true if any requested date overlaps an already-booked slot.
 */
export function hasDateOverlap(
  requestedSlots: readonly string[],
  bookedSlots: readonly string[],
): boolean {
  return findConflictingDates(requestedSlots, bookedSlots).length > 0;
}

/**
 * Checks whether a user is allowed to cancel a `confirmed` booking:
 * must be at least 24 hours before 00:00:00 local time of `startDate`.
 */
export function canUserCancelConfirmedBooking(
  startDate: string,
  now: Date = new Date(),
): boolean {
  const parsed = parseIsoDate(startDate);
  if (!parsed) {
    return false;
  }

  const startOfPickupDayLocal = new Date(
    parsed.year,
    parsed.month - 1,
    parsed.day,
    0,
    0,
    0,
    0,
  );

  const diffMs = startOfPickupDayLocal.getTime() - now.getTime();
  return diffMs >= FREE_CANCEL_HOURS_BEFORE_START * MS_PER_HOUR;
}

/**
 * Builds the canonical Firestore document ID for `car_slots/{carId}_{YYYY-MM-DD}`.
 */
export function buildCarSlotId(carId: string, date: string): string {
  const cleanCarId = carId.trim();
  if (!cleanCarId) {
    throw new Error("carId không được để trống.");
  }
  if (!isValidIsoDate(date)) {
    throw new Error(`Ngày slot không hợp lệ: ${date}`);
  }
  return `${cleanCarId}_${date}`;
}
