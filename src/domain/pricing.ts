// Pure TypeScript domain module — DO NOT import React or Firebase SDK here.
import {
  MAX_RENTAL_DAYS,
  MIN_RENTAL_DAYS,
  validateDateRange,
} from "./dateUtils";

export interface PriceBreakdown {
  totalDays: number;
  pricePerDay: number;
  totalPrice: number;
}

function assertValidPricePerDay(pricePerDay: number): void {
  if (
    !Number.isFinite(pricePerDay) ||
    !Number.isInteger(pricePerDay) ||
    pricePerDay <= 0
  ) {
    throw new Error("Đơn giá thuê/ngày phải là số nguyên dương (VND).");
  }
}

/**
 * Calculates inclusive rental days for a validated date range (1 to 30 days).
 */
export function calculateRentalDays(
  startDate: string,
  endDate: string,
): number {
  const validation = validateDateRange(startDate, endDate);
  if (!validation.valid || validation.totalDays === undefined) {
    throw new Error(validation.message ?? "Khoảng ngày thuê không hợp lệ.");
  }
  return validation.totalDays;
}

/**
 * Calculates total booking cost for a validated inclusive slot count (1 to 30 days).
 */
export function calculatePriceForSlots(
  pricePerDay: number,
  slotCount: number,
): PriceBreakdown {
  assertValidPricePerDay(pricePerDay);

  if (
    !Number.isInteger(slotCount) ||
    slotCount < MIN_RENTAL_DAYS ||
    slotCount > MAX_RENTAL_DAYS
  ) {
    throw new Error(
      `Số ngày thuê phải là số nguyên từ ${MIN_RENTAL_DAYS} đến ${MAX_RENTAL_DAYS} ngày.`,
    );
  }

  return {
    totalDays: slotCount,
    pricePerDay,
    totalPrice: pricePerDay * slotCount,
  };
}

/**
 * Calculates inclusive rental days and total booking price from startDate to endDate.
 */
export function calculateBookingPrice(
  pricePerDay: number,
  startDate: string,
  endDate: string,
): PriceBreakdown {
  assertValidPricePerDay(pricePerDay);
  const totalDays = calculateRentalDays(startDate, endDate);

  return {
    totalDays,
    pricePerDay,
    totalPrice: pricePerDay * totalDays,
  };
}
