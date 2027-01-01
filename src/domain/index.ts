export {
  FREE_CANCEL_HOURS_BEFORE_START,
  MAX_RENTAL_DAYS,
  MIN_RENTAL_DAYS,
  buildCarSlotId,
  canUserCancelConfirmedBooking,
  findConflictingDates,
  generateSlotDates,
  hasDateOverlap,
  isValidIsoDate,
  parseIsoDate,
  toLocalIsoDate,
  validateDateRange,
} from "./dateUtils";
export type {
  DateRangeErrorCode,
  DateRangeValidationResult,
  ParsedIsoDate,
} from "./dateUtils";

export {
  calculateBookingPrice,
  calculatePriceForSlots,
  calculateRentalDays,
} from "./pricing";
export type { PriceBreakdown } from "./pricing";

export {
  canTransitionBooking,
  getAvailableTransitions,
  isTerminalBookingStatus,
  requiresSlotRelease,
} from "./bookingStateMachine";
export type {
  BookingTransitionContext,
  SlotEffect,
  TransitionCheckResult,
} from "./bookingStateMachine";
