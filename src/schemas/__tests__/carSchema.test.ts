import { zodResolver } from "@hookform/resolvers/zod";
import { carSchema, CarFormValues } from "../carSchema";

const validCarPayload: CarFormValues = {
  name: "Mazda CX-5 2.0 Premium",
  brand: "Mazda",
  year: 2024,
  branch: "Quận 1, TP.HCM",
  category: "cuv",
  seats: 5,
  transmission: "automatic",
  fuelType: "petrol",
  plateNumber: "51K-123.45",
  pricePerDay: 1_200_000,
  images: ["https://example.com/cx5.jpg"],
  description: "Xe gia đình gầm cao rộng rãi, bảo dưỡng định kỳ chính hãng.",
  status: "active",
};

describe("carSchema & zodResolver compatibility", () => {
  it("creates a valid zodResolver for carSchema", () => {
    const resolver = zodResolver(carSchema);
    expect(typeof resolver).toBe("function");
  });

  it("accepts a valid car payload including cuv category", () => {
    const result = carSchema.safeParse(validCarPayload);
    expect(result.success).toBe(true);
  });

  it("rejects invalid pricePerDay (non-integer, <= 0, below min, above max)", () => {
    expect(
      carSchema.safeParse({ ...validCarPayload, pricePerDay: 0 }).success,
    ).toBe(false);
    expect(
      carSchema.safeParse({ ...validCarPayload, pricePerDay: -500_000 })
        .success,
    ).toBe(false);
    expect(
      carSchema.safeParse({ ...validCarPayload, pricePerDay: 50_000 }).success,
    ).toBe(false);
    expect(
      carSchema.safeParse({ ...validCarPayload, pricePerDay: 1_200_000.5 })
        .success,
    ).toBe(false);
    expect(
      carSchema.safeParse({ ...validCarPayload, pricePerDay: 60_000_000 })
        .success,
    ).toBe(false);
  });

  it("rejects empty images array or more than 6 images", () => {
    expect(
      carSchema.safeParse({ ...validCarPayload, images: [] }).success,
    ).toBe(false);
    expect(
      carSchema.safeParse({
        ...validCarPayload,
        images: [
          "https://a.com/1.jpg",
          "https://a.com/2.jpg",
          "https://a.com/3.jpg",
          "https://a.com/4.jpg",
          "https://a.com/5.jpg",
          "https://a.com/6.jpg",
          "https://a.com/7.jpg",
        ],
      }).success,
    ).toBe(false);
  });

  it("rejects invalid category, fuelType, seats, or short plateNumber", () => {
    expect(
      carSchema.safeParse({ ...validCarPayload, category: "truck" }).success,
    ).toBe(false);
    expect(
      carSchema.safeParse({ ...validCarPayload, fuelType: "gasoline" }).success,
    ).toBe(false);
    expect(
      carSchema.safeParse({ ...validCarPayload, seats: 1 }).success,
    ).toBe(false);
    expect(
      carSchema.safeParse({ ...validCarPayload, plateNumber: "51A" }).success,
    ).toBe(false);
    expect(
      carSchema.safeParse({ ...validCarPayload, year: 2010 }).success,
    ).toBe(false);
    expect(
      carSchema.safeParse({ ...validCarPayload, year: 2024.5 }).success,
    ).toBe(false);
    expect(
      carSchema.safeParse({ ...validCarPayload, branch: " " }).success,
    ).toBe(false);
  });
});
