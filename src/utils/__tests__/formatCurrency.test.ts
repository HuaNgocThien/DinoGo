import { formatPricePerDay, formatVnd } from "../formatCurrency";

describe("formatCurrency", () => {
  it("formats standard VND amounts with dot separators", () => {
    expect(formatVnd(1_200_000)).toBe("1.200.000đ");
    expect(formatVnd(850_000)).toBe("850.000đ");
    expect(formatVnd(500)).toBe("500đ");
  });

  it("handles zero, negative, decimal, and non-finite edge cases safely", () => {
    expect(formatVnd(0)).toBe("0đ");
    expect(formatVnd(-250_000)).toBe("-250.000đ");
    expect(formatVnd(999_999.6)).toBe("1.000.000đ");
    expect(formatVnd(Number.NaN)).toBe("0đ");
    expect(formatVnd(Number.POSITIVE_INFINITY)).toBe("0đ");
  });

  it("formats price per day suffix correctly", () => {
    expect(formatPricePerDay(1_200_000)).toBe("1.200.000đ/ngày");
  });
});
