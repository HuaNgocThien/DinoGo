// Pure TypeScript domain module — DO NOT import React or Firebase SDK here.
import { BookingStatus, UserRole } from "../types";

export interface TransitionCheckResult {
  allowed: boolean;
  reason?: string;
}

export type BookingTransitionContext = {
  from: BookingStatus;
  to: BookingStatus;
  role: UserRole;
  canCancelConfirmed?: boolean;
};

// TODO (Phase 4): Implement role-based booking state machine transitions.
