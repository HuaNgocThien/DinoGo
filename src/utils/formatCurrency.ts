/**
 * Formats an integer VND amount using dot thousands separators (e.g. 1200000 -> "1.200.000đ").
 */
export function formatVnd(amount: number): string {
  if (!Number.isFinite(amount)) {
    return "0đ";
  }

  const rounded = Math.round(amount);
  const sign = rounded < 0 ? "-" : "";
  const formattedDigits = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  return `${sign}${formattedDigits}đ`;
}

export function formatPricePerDay(pricePerDay: number): string {
  return `${formatVnd(pricePerDay)}/ngày`;
}
