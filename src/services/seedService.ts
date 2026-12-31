import { SEED_CARS } from "../data/seedCars";
import { createCar, getAllCars, updateCar } from "./carService";

export interface SeedCarsResult {
  created: number;
  updated: number;
  skipped: number;
  total: number;
}

/**
 * Seeds the Firestore `cars` collection idempotently using normalized plate numbers.
 * Also backfills `year` and `branch` on existing seeded cars if missing.
 */
export async function seedCarsToFirestore(): Promise<SeedCarsResult> {
  const existingCars = await getAllCars();
  const existingByPlate = new Map(
    existingCars.map((car) => [car.plateNumber.trim().toUpperCase(), car]),
  );

  let created = 0;
  let updated = 0;
  let skipped = 0;

  for (const car of SEED_CARS) {
    const normalizedPlate = car.plateNumber.trim().toUpperCase();
    const existing = existingByPlate.get(normalizedPlate);

    if (existing) {
      const needsBackfill = !existing.year || !existing.branch?.trim();
      if (needsBackfill) {
        await updateCar(existing.id, {
          year: existing.year || car.year,
          branch: existing.branch?.trim() || car.branch,
        });
        updated += 1;
      } else {
        skipped += 1;
      }
      continue;
    }

    const createdCar = await createCar(car);
    existingByPlate.set(normalizedPlate, createdCar);
    created += 1;
  }

  return {
    created,
    updated,
    skipped,
    total: SEED_CARS.length,
  };
}
