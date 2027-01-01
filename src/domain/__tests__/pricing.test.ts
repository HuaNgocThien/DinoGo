import {
  calculateBookingPrice,
  calculatePriceForSlots,
  calculateRentalDays,
} from "../pricing";

describe("pricing", () => {
  it("calculates inclusive rental days and total price accurately", () => {
    expect(calculateRentalDays("2026-08-10", "2026-08-10")).toBe(1);
    expect(calculateRentalDays("2026-08-10", "2026-08-13")).toBe(4);

    expect(
      calculateBookingPrice(1_200_000, "2026-08-10", "2026-08-13"),
    ).toEqual({
      totalDays: 4,
      pricePerDay: 1_200_000,
      totalPrice: 4_800_000,
    });

    expect(calculateBookingPrice(650_000, "2026-08-10", "2026-08-10")).toEqual({
      totalDays: 1,
      pricePerDay: 650_000,
      totalPrice: 650_000,
    });
  });

  it("calculates price for exact 30-day upper boundary and rejects 31 days", () => {
    expect(calculateBookingPrice(500_000, "2026-08-01", "2026-08-30")).toEqual({
      totalDays: 30,
      pricePerDay: 500_000,
      totalPrice: 15_000_000,
    });

    expect(() =>
      calculateBookingPrice(500_000, "2026-08-01", "2026-08-31"),
    ).toThrow();
  });

  it("validates calculatePriceForSlots boundaries", () => {
    expect(calculatePriceForSlots(1_000_000, 3)).toEqual({
      totalDays: 3,
      pricePerDay: 1_000_000,
      totalPrice: 3_000_000,
    });

    expect(() => calculatePriceForSlots(1_000_000, 0)).toThrow();
    expect(() => calculatePriceForSlots(1_000_000, 31)).toThrow();
    expect(() => calculatePriceForSlots(1_000_000, 2.5)).toThrow();
  });

  it("rejects invalid pricePerDay values", () => {
    expect(() =>
      calculateBookingPrice(0, "2026-08-10", "2026-08-12"),
    ).toThrow();
    expect(() =>
      calculateBookingPrice(-500_000, "2026-08-10", "2026-08-12"),
    ).toThrow();
    expect(() =>
      calculateBookingPrice(500_000.5, "2026-08-10", "2026-08-12"),
    ).toThrow();
    expect(() =>
      calculateBookingPrice(Number.NaN, "2026-08-10", "2026-08-12"),
    ).toThrow();
  });
});
