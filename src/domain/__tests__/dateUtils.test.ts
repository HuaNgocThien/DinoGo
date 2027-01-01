import {
  buildCarSlotId,
  canUserCancelConfirmedBooking,
  findConflictingDates,
  generateSlotDates,
  hasDateOverlap,
  isValidIsoDate,
  MAX_RENTAL_DAYS,
  toLocalIsoDate,
  validateDateRange,
} from "../dateUtils";

describe("dateUtils", () => {
  describe("isValidIsoDate & toLocalIsoDate", () => {
    it("accepts valid calendar dates including leap year Feb 29", () => {
      expect(isValidIsoDate("2026-08-10")).toBe(true);
      expect(isValidIsoDate("2024-02-29")).toBe(true);
      expect(isValidIsoDate("2026-12-31")).toBe(true);
    });

    it("rejects malformed strings and non-existent calendar dates", () => {
      expect(isValidIsoDate("2026-02-29")).toBe(false);
      expect(isValidIsoDate("2026-02-30")).toBe(false);
      expect(isValidIsoDate("2026-04-31")).toBe(false);
      expect(isValidIsoDate("2026-13-01")).toBe(false);
      expect(isValidIsoDate("2026-8-10")).toBe(false);
      expect(isValidIsoDate("10-08-2026")).toBe(false);
      expect(isValidIsoDate("")).toBe(false);
    });

    it("formats local Date without UTC shift", () => {
      const localLateNight = new Date(2026, 7, 10, 23, 59, 59); // 2026-08-10 23:59:59 local
      expect(toLocalIsoDate(localLateNight)).toBe("2026-08-10");

      const localEarlyMorning = new Date(2026, 7, 10, 0, 5, 0); // 2026-08-10 00:05:00 local
      expect(toLocalIsoDate(localEarlyMorning)).toBe("2026-08-10");
    });
  });

  describe("validateDateRange & generateSlotDates (Inclusive Date Range)", () => {
    it("generates 1 slot when startDate equals endDate", () => {
      expect(generateSlotDates("2026-08-10", "2026-08-10")).toEqual([
        "2026-08-10",
      ]);
    });

    it("generates 4 inclusive slots for 2026-08-10 to 2026-08-13", () => {
      expect(generateSlotDates("2026-08-10", "2026-08-13")).toEqual([
        "2026-08-10",
        "2026-08-11",
        "2026-08-12",
        "2026-08-13",
      ]);
    });

    it("handles month, year, and leap year boundaries accurately", () => {
      expect(generateSlotDates("2026-12-30", "2027-01-02")).toEqual([
        "2026-12-30",
        "2026-12-31",
        "2027-01-01",
        "2027-01-02",
      ]);
      expect(generateSlotDates("2024-02-28", "2024-03-01")).toEqual([
        "2024-02-28",
        "2024-02-29",
        "2024-03-01",
      ]);
    });

    it("accepts exact 30-day inclusive range and rejects 31-day range", () => {
      const ok30 = validateDateRange("2026-08-01", "2026-08-30");
      expect(ok30.valid).toBe(true);
      expect(ok30.totalDays).toBe(MAX_RENTAL_DAYS);
      expect(generateSlotDates("2026-08-01", "2026-08-30")).toHaveLength(30);

      const fail31 = validateDateRange("2026-08-01", "2026-08-31");
      expect(fail31.valid).toBe(false);
      expect(fail31.errorCode).toBe("EXCEEDS_MAX_DAYS");
      expect(() => generateSlotDates("2026-08-01", "2026-08-31")).toThrow();
    });

    it("rejects endDate before startDate and startDate in the past", () => {
      const reversed = validateDateRange("2026-08-13", "2026-08-10");
      expect(reversed.valid).toBe(false);
      expect(reversed.errorCode).toBe("END_BEFORE_START");

      const past = validateDateRange("2026-08-09", "2026-08-12", "2026-08-10");
      expect(past.valid).toBe(false);
      expect(past.errorCode).toBe("START_IN_PAST");

      const startingToday = validateDateRange(
        "2026-08-10",
        "2026-08-12",
        "2026-08-10",
      );
      expect(startingToday.valid).toBe(true);
      expect(startingToday.totalDays).toBe(3);
    });

    it("rejects invalid date formats", () => {
      const invalid = validateDateRange("2026-02-30", "2026-03-02");
      expect(invalid.valid).toBe(false);
      expect(invalid.errorCode).toBe("INVALID_DATE_FORMAT");
    });
  });

  describe("hasDateOverlap & findConflictingDates", () => {
    const booked = ["2026-08-10", "2026-08-11", "2026-08-12", "2026-08-13"];

    it("detects overlap on exact start date boundary", () => {
      const requested = generateSlotDates("2026-08-08", "2026-08-10");
      expect(hasDateOverlap(requested, booked)).toBe(true);
      expect(findConflictingDates(requested, booked)).toEqual(["2026-08-10"]);
    });

    it("detects overlap on exact end date boundary", () => {
      const requested = generateSlotDates("2026-08-13", "2026-08-15");
      expect(hasDateOverlap(requested, booked)).toBe(true);
      expect(findConflictingDates(requested, booked)).toEqual(["2026-08-13"]);
    });

    it("detects nested and enveloping overlaps", () => {
      expect(hasDateOverlap(["2026-08-11", "2026-08-12"], booked)).toBe(true);
      expect(
        hasDateOverlap(generateSlotDates("2026-08-09", "2026-08-14"), booked),
      ).toBe(true);
    });

    it("allows immediately adjacent non-overlapping ranges", () => {
      const before = generateSlotDates("2026-08-07", "2026-08-09");
      const after = generateSlotDates("2026-08-14", "2026-08-16");
      expect(hasDateOverlap(before, booked)).toBe(false);
      expect(hasDateOverlap(after, booked)).toBe(false);
      expect(findConflictingDates(after, booked)).toEqual([]);
    });
  });

  describe("canUserCancelConfirmedBooking (24h rule)", () => {
    it("allows cancellation when >= 24 hours before startDate 00:00:00 local", () => {
      const exact24hBefore = new Date(2026, 7, 9, 0, 0, 0, 0); // 2026-08-09 00:00:00
      expect(canUserCancelConfirmedBooking("2026-08-10", exact24hBefore)).toBe(
        true,
      );

      const twoDaysBefore = new Date(2026, 7, 8, 12, 0, 0, 0);
      expect(canUserCancelConfirmedBooking("2026-08-10", twoDaysBefore)).toBe(
        true,
      );
    });

    it("rejects cancellation when < 24 hours before startDate or already started", () => {
      const oneSecondLate = new Date(2026, 7, 9, 0, 0, 1, 0); // 23h59m59s left
      expect(canUserCancelConfirmedBooking("2026-08-10", oneSecondLate)).toBe(
        false,
      );

      const onPickupDay = new Date(2026, 7, 10, 9, 0, 0, 0);
      expect(canUserCancelConfirmedBooking("2026-08-10", onPickupDay)).toBe(
        false,
      );

      expect(canUserCancelConfirmedBooking("invalid-date", onPickupDay)).toBe(
        false,
      );
    });
  });

  describe("buildCarSlotId", () => {
    it("builds canonical {carId}_{YYYY-MM-DD} ID and rejects invalid inputs", () => {
      expect(buildCarSlotId("car123", "2026-08-10")).toBe("car123_2026-08-10");
      expect(() => buildCarSlotId("  ", "2026-08-10")).toThrow();
      expect(() => buildCarSlotId("car123", "2026-02-30")).toThrow();
    });
  });
});
