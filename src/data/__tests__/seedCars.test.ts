import { CAR_CATEGORIES, carSchema } from "../../schemas/carSchema";
import { SEED_CARS } from "../seedCars";

describe("SEED_CARS dataset", () => {
  it("contains 15 realistic cars and every car passes carSchema validation", () => {
    expect(SEED_CARS).toHaveLength(15);

    for (const car of SEED_CARS) {
      const result = carSchema.safeParse(car);
      expect(result.success).toBe(true);
    }
  });

  it("has unique normalized plate numbers across all cars", () => {
    const plates = SEED_CARS.map((car) =>
      car.plateNumber.trim().toUpperCase(),
    );
    expect(new Set(plates).size).toBe(SEED_CARS.length);
  });

  it("covers all 6 categories, both transmissions, VinFast EVs, luxury cars, and maintenance status", () => {
    const categories = new Set(SEED_CARS.map((car) => car.category));
    for (const category of CAR_CATEGORIES) {
      expect(categories.has(category)).toBe(true);
    }

    const transmissions = new Set(SEED_CARS.map((car) => car.transmission));
    expect(transmissions.has("automatic")).toBe(true);
    expect(transmissions.has("manual")).toBe(true);

    const brands = new Set(SEED_CARS.map((car) => car.brand));
    expect(brands.has("VinFast")).toBe(true);
    expect(brands.has("BMW")).toBe(true);
    expect(brands.has("Mercedes-Benz")).toBe(true);

    const statuses = new Set(SEED_CARS.map((car) => car.status));
    expect(statuses.has("active")).toBe(true);
    expect(statuses.has("maintenance")).toBe(true);
  });
});
