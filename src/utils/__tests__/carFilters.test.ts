import { Timestamp } from "firebase/firestore";
import { CarDoc } from "../../types";
import {
  countActiveAdvancedFilters,
  DEFAULT_CAR_FILTERS,
  filterCars,
  hasAnyActiveFilter,
} from "../carFilters";

const mockTimestamp = {} as Timestamp;

const mockCars: CarDoc[] = [
  {
    id: "car-1",
    name: "Hyundai Accent 1.4 MT",
    brand: "Hyundai",
    year: 2023,
    branch: "Quận 7, TP.HCM",
    category: "sedan",
    seats: 5,
    transmission: "manual",
    fuelType: "petrol",
    plateNumber: "51K-102.45",
    pricePerDay: 550_000,
    images: ["https://example.com/1.jpg"],
    description: "Sedan số sàn tiết kiệm.",
    status: "active",
    createdAt: mockTimestamp,
    updatedAt: mockTimestamp,
  },
  {
    id: "car-2",
    name: "Mazda CX-5 2.0 Premium",
    brand: "Mazda",
    year: 2024,
    branch: "Quận 1, TP.HCM",
    category: "cuv",
    seats: 5,
    transmission: "automatic",
    fuelType: "petrol",
    plateNumber: "51K-508.66",
    pricePerDay: 1_050_000,
    images: ["https://example.com/2.jpg"],
    description: "CUV 5 chỗ sang trọng.",
    status: "active",
    createdAt: mockTimestamp,
    updatedAt: mockTimestamp,
  },
  {
    id: "car-3",
    name: "VinFast VF 8 Plus",
    brand: "VinFast",
    year: 2024,
    branch: "Quận 7, TP.HCM",
    category: "electric",
    seats: 5,
    transmission: "automatic",
    fuelType: "electric",
    plateNumber: "51K-968.88",
    pricePerDay: 1_300_000,
    images: ["https://example.com/3.jpg"],
    description: "SUV điện cỡ D.",
    status: "active",
    createdAt: mockTimestamp,
    updatedAt: mockTimestamp,
  },
  {
    id: "car-4",
    name: "Mercedes-Benz GLC 300 4MATIC",
    brand: "Mercedes-Benz",
    year: 2025,
    branch: "Quận 1, TP.HCM",
    category: "suv",
    seats: 5,
    transmission: "automatic",
    fuelType: "petrol",
    plateNumber: "51K-999.00",
    pricePerDay: 2_900_000,
    images: ["https://example.com/4.jpg"],
    description: "SUV hạng sang.",
    status: "active",
    createdAt: mockTimestamp,
    updatedAt: mockTimestamp,
  },
];

describe("filterCars", () => {
  it("returns all cars when default filters are active", () => {
    const result = filterCars(mockCars, DEFAULT_CAR_FILTERS);
    expect(result).toHaveLength(4);
    expect(hasAnyActiveFilter(DEFAULT_CAR_FILTERS)).toBe(false);
    expect(countActiveAdvancedFilters(DEFAULT_CAR_FILTERS)).toBe(0);
  });

  it("filters case-insensitively by car name or brand", () => {
    expect(
      filterCars(mockCars, { ...DEFAULT_CAR_FILTERS, searchQuery: "  cx-5 " }),
    ).toHaveLength(1);
    expect(
      filterCars(mockCars, { ...DEFAULT_CAR_FILTERS, searchQuery: "VINFAST" }),
    ).toHaveLength(1);
    expect(
      filterCars(mockCars, { ...DEFAULT_CAR_FILTERS, searchQuery: "Porsche" }),
    ).toHaveLength(0);
  });

  it("filters by category (including cuv), transmission, and priceRange combined", () => {
    const cuvCars = filterCars(mockCars, {
      ...DEFAULT_CAR_FILTERS,
      category: "cuv",
    });
    expect(cuvCars.map((c) => c.id)).toEqual(["car-2"]);

    const manualBudgetCars = filterCars(mockCars, {
      ...DEFAULT_CAR_FILTERS,
      transmission: "manual",
      priceRange: "under_700k",
    });
    expect(manualBudgetCars.map((c) => c.id)).toEqual(["car-1"]);

    const luxuryCars = filterCars(mockCars, {
      ...DEFAULT_CAR_FILTERS,
      priceRange: "over_1500k",
    });
    expect(luxuryCars.map((c) => c.id)).toEqual(["car-4"]);
  });

  it("sorts by price ascending and descending without mutating input array", () => {
    const asc = filterCars(mockCars, {
      ...DEFAULT_CAR_FILTERS,
      sortBy: "price_asc",
    });
    expect(asc.map((c) => c.id)).toEqual(["car-1", "car-2", "car-3", "car-4"]);

    const desc = filterCars(mockCars, {
      ...DEFAULT_CAR_FILTERS,
      sortBy: "price_desc",
    });
    expect(desc.map((c) => c.id)).toEqual(["car-4", "car-3", "car-2", "car-1"]);
    expect(mockCars[0].id).toBe("car-1");
  });

  it("counts active advanced filters accurately", () => {
    const criteria = {
      ...DEFAULT_CAR_FILTERS,
      category: "suv" as const,
      transmission: "automatic" as const,
      priceRange: "over_1500k" as const,
    };
    expect(countActiveAdvancedFilters(criteria)).toBe(2);
    expect(hasAnyActiveFilter(criteria)).toBe(true);
  });
});
