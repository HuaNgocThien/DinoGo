import {
  CarCategory,
  CarDoc,
  FuelType,
  Transmission,
} from "../types";

export type PriceRangeKey = "all" | "under_700k" | "700k_to_1500k" | "over_1500k";
export type CarSortKey = "newest" | "price_asc" | "price_desc";

export interface CarFilterCriteria {
  searchQuery: string;
  category: CarCategory | "all";
  transmission: Transmission | "all";
  seats: number | "all";
  priceRange: PriceRangeKey;
  sortBy: CarSortKey;
}

export const DEFAULT_CAR_FILTERS: CarFilterCriteria = {
  searchQuery: "",
  category: "all",
  transmission: "all",
  seats: "all",
  priceRange: "all",
  sortBy: "newest",
};

export const CATEGORY_LABELS: Record<CarCategory, string> = {
  sedan: "Sedan",
  suv: "SUV",
  cuv: "CUV",
  mpv: "MPV",
  hatchback: "Hatchback",
  electric: "Xe điện",
};

export const TRANSMISSION_LABELS: Record<Transmission, string> = {
  automatic: "Số tự động",
  manual: "Số sàn",
};

export const FUEL_TYPE_LABELS: Record<FuelType, string> = {
  petrol: "Xăng",
  diesel: "Dầu",
  electric: "Điện",
  hybrid: "Hybrid",
};

export const PRICE_RANGE_LABELS: Record<PriceRangeKey, string> = {
  all: "Tất cả mức giá",
  under_700k: "Dưới 700k",
  "700k_to_1500k": "700k – 1.5tr",
  over_1500k: "Trên 1.5tr",
};

export const SORT_LABELS: Record<CarSortKey, string> = {
  newest: "Mới nhất",
  price_asc: "Giá thấp → cao",
  price_desc: "Giá cao → thấp",
};

function matchesPriceRange(pricePerDay: number, range: PriceRangeKey): boolean {
  switch (range) {
    case "under_700k":
      return pricePerDay < 700_000;
    case "700k_to_1500k":
      return pricePerDay >= 700_000 && pricePerDay <= 1_500_000;
    case "over_1500k":
      return pricePerDay > 1_500_000;
    case "all":
    default:
      return true;
  }
}

export function countActiveAdvancedFilters(criteria: CarFilterCriteria): number {
  let count = 0;
  if (criteria.transmission !== "all") count += 1;
  if (criteria.seats !== "all") count += 1;
  if (criteria.priceRange !== "all") count += 1;
  if (criteria.sortBy !== "newest") count += 1;
  return count;
}

export function hasAnyActiveFilter(criteria: CarFilterCriteria): boolean {
  return (
    criteria.searchQuery.trim().length > 0 ||
    criteria.category !== "all" ||
    countActiveAdvancedFilters(criteria) > 0
  );
}

/**
 * Pure client-side search, multi-criteria filter, and sort for Single-Fleet car browsing.
 */
export function filterCars(
  cars: CarDoc[],
  criteria: CarFilterCriteria,
): CarDoc[] {
  const normalizedQuery = criteria.searchQuery.trim().toLowerCase();

  const filtered = cars.filter((car) => {
    if (normalizedQuery.length > 0) {
      const matchesName = car.name.toLowerCase().includes(normalizedQuery);
      const matchesBrand = car.brand.toLowerCase().includes(normalizedQuery);
      if (!matchesName && !matchesBrand) {
        return false;
      }
    }

    if (criteria.category !== "all" && car.category !== criteria.category) {
      return false;
    }

    if (
      criteria.transmission !== "all" &&
      car.transmission !== criteria.transmission
    ) {
      return false;
    }

    if (criteria.seats !== "all" && car.seats !== criteria.seats) {
      return false;
    }

    if (!matchesPriceRange(car.pricePerDay, criteria.priceRange)) {
      return false;
    }

    return true;
  });

  if (criteria.sortBy === "price_asc") {
    return [...filtered].sort((a, b) => a.pricePerDay - b.pricePerDay);
  }

  if (criteria.sortBy === "price_desc") {
    return [...filtered].sort((a, b) => b.pricePerDay - a.pricePerDay);
  }

  return filtered;
}
