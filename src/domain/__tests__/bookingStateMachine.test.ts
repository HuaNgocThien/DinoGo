import { BookingStatus } from "../../types";
import {
  canTransitionBooking,
  getAvailableTransitions,
  isTerminalBookingStatus,
  requiresSlotRelease,
} from "../bookingStateMachine";

describe("bookingStateMachine", () => {
  const moreThan24hBefore = new Date(2026, 7, 8, 10, 0, 0); // 2026-08-08 10:00
  const lessThan24hBefore = new Date(2026, 7, 9, 10, 0, 0); // 2026-08-09 10:00 (< 24h before 2026-08-10)

  describe("valid transitions & slotEffect", () => {
    it("allows Admin to confirm or reject pending bookings", () => {
      expect(
        canTransitionBooking({
          from: "pending",
          to: "confirmed",
          role: "admin",
          isCarActive: true,
        }),
      ).toEqual({ allowed: true, slotEffect: "keep" });

      expect(
        canTransitionBooking({
          from: "pending",
          to: "rejected",
          role: "admin",
        }),
      ).toEqual({ allowed: true, slotEffect: "release" });
    });

    it("blocks Admin from confirming pending booking if car is no longer active", () => {
      const result = canTransitionBooking({
        from: "pending",
        to: "confirmed",
        role: "admin",
        isCarActive: false,
      });
      expect(result.allowed).toBe(false);
    });

    it("allows User to cancel pending booking freely and release slots", () => {
      expect(
        canTransitionBooking({
          from: "pending",
          to: "cancelled",
          role: "user",
        }),
      ).toEqual({ allowed: true, slotEffect: "release" });
    });

    it("enforces 24h rule for User cancelling confirmed booking while Admin can cancel anytime", () => {
      expect(
        canTransitionBooking({
          from: "confirmed",
          to: "cancelled",
          role: "user",
          startDate: "2026-08-10",
          now: moreThan24hBefore,
        }),
      ).toEqual({ allowed: true, slotEffect: "release" });

      const lateUserCancel = canTransitionBooking({
        from: "confirmed",
        to: "cancelled",
        role: "user",
        startDate: "2026-08-10",
        now: lessThan24hBefore,
      });
      expect(lateUserCancel.allowed).toBe(false);

      expect(
        canTransitionBooking({
          from: "confirmed",
          to: "cancelled",
          role: "admin",
          startDate: "2026-08-10",
          now: lessThan24hBefore,
        }),
      ).toEqual({ allowed: true, slotEffect: "release" });
    });

    it("allows Admin to hand over (ongoing) and complete bookings", () => {
      expect(
        canTransitionBooking({
          from: "confirmed",
          to: "ongoing",
          role: "admin",
        }),
      ).toEqual({ allowed: true, slotEffect: "keep" });

      expect(
        canTransitionBooking({
          from: "ongoing",
          to: "completed",
          role: "admin",
        }),
      ).toEqual({ allowed: true, slotEffect: "keep" });
    });
  });

  describe("role violations, skipped states & terminal states", () => {
    it("blocks User from Admin-only transitions", () => {
      expect(
        canTransitionBooking({
          from: "pending",
          to: "confirmed",
          role: "user",
        }).allowed,
      ).toBe(false);
      expect(
        canTransitionBooking({
          from: "pending",
          to: "rejected",
          role: "user",
        }).allowed,
      ).toBe(false);
      expect(
        canTransitionBooking({
          from: "confirmed",
          to: "ongoing",
          role: "user",
        }).allowed,
      ).toBe(false);
      expect(
        canTransitionBooking({
          from: "ongoing",
          to: "completed",
          role: "user",
        }).allowed,
      ).toBe(false);
    });

    it("blocks Admin from using user-only pending -> cancelled or skipping states", () => {
      expect(
        canTransitionBooking({
          from: "pending",
          to: "cancelled",
          role: "admin",
        }).allowed,
      ).toBe(false);
      expect(
        canTransitionBooking({
          from: "pending",
          to: "ongoing",
          role: "admin",
        }).allowed,
      ).toBe(false);
      expect(
        canTransitionBooking({
          from: "pending",
          to: "completed",
          role: "admin",
        }).allowed,
      ).toBe(false);
      expect(
        canTransitionBooking({
          from: "confirmed",
          to: "completed",
          role: "admin",
        }).allowed,
      ).toBe(false);
      expect(
        canTransitionBooking({
          from: "ongoing",
          to: "cancelled",
          role: "admin",
        }).allowed,
      ).toBe(false);
    });

    it("blocks all transitions out of terminal states for both roles", () => {
      const terminals: BookingStatus[] = ["completed", "rejected", "cancelled"];
      const targets: BookingStatus[] = [
        "pending",
        "confirmed",
        "ongoing",
        "completed",
        "rejected",
        "cancelled",
      ];

      for (const terminal of terminals) {
        expect(isTerminalBookingStatus(terminal)).toBe(true);
        for (const target of targets) {
          expect(
            canTransitionBooking({
              from: terminal,
              to: target,
              role: "admin",
            }).allowed,
          ).toBe(false);
          expect(
            canTransitionBooking({
              from: terminal,
              to: target,
              role: "user",
            }).allowed,
          ).toBe(false);
        }
      }
    });
  });

  describe("helpers", () => {
    it("identifies slot-releasing statuses correctly", () => {
      expect(requiresSlotRelease("rejected")).toBe(true);
      expect(requiresSlotRelease("cancelled")).toBe(true);
      expect(requiresSlotRelease("confirmed")).toBe(false);
      expect(requiresSlotRelease("ongoing")).toBe(false);
      expect(requiresSlotRelease("completed")).toBe(false);
    });

    it("returns exact available transitions per status and role", () => {
      expect(getAvailableTransitions("pending", "admin")).toEqual([
        "confirmed",
        "rejected",
      ]);
      expect(getAvailableTransitions("pending", "user")).toEqual(["cancelled"]);
      expect(
        getAvailableTransitions("confirmed", "user", {
          startDate: "2026-08-10",
          now: moreThan24hBefore,
        }),
      ).toEqual(["cancelled"]);
      expect(
        getAvailableTransitions("confirmed", "user", {
          startDate: "2026-08-10",
          now: lessThan24hBefore,
        }),
      ).toEqual([]);
      expect(getAvailableTransitions("confirmed", "admin")).toEqual([
        "ongoing",
        "cancelled",
      ]);
      expect(getAvailableTransitions("ongoing", "admin")).toEqual([
        "completed",
      ]);
      expect(getAvailableTransitions("completed", "admin")).toEqual([]);
    });
  });
});
