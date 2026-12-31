import { z } from "zod";

export const CAR_CATEGORIES = [
  "sedan",
  "suv",
  "cuv",
  "mpv",
  "hatchback",
  "electric",
] as const;

export const CAR_TRANSMISSIONS = ["automatic", "manual"] as const;
export const CAR_FUEL_TYPES = [
  "petrol",
  "diesel",
  "electric",
  "hybrid",
] as const;
export const CAR_STATUSES = ["active", "maintenance", "inactive"] as const;

export const MIN_CAR_PRICE_PER_DAY = 100_000;
export const MAX_CAR_PRICE_PER_DAY = 50_000_000;
export const MIN_CAR_YEAR = 2015;
export const MAX_CAR_YEAR = new Date().getFullYear() + 1;
export const MAX_CAR_IMAGES = 6;

export const carSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Tên xe phải có ít nhất 2 ký tự")
    .max(100, "Tên xe tối đa 100 ký tự"),
  brand: z
    .string()
    .trim()
    .min(2, "Hãng xe phải có ít nhất 2 ký tự")
    .max(50, "Hãng xe tối đa 50 ký tự"),
  year: z
    .number({ message: "Đời xe phải là số hợp lệ" })
    .int("Đời xe phải là số nguyên")
    .min(MIN_CAR_YEAR, `Đời xe tối thiểu từ năm ${MIN_CAR_YEAR}`)
    .max(MAX_CAR_YEAR, `Đời xe tối đa đến năm ${MAX_CAR_YEAR}`),
  branch: z
    .string()
    .trim()
    .min(2, "Chi nhánh phải có ít nhất 2 ký tự")
    .max(100, "Chi nhánh tối đa 100 ký tự"),
  category: z.enum(CAR_CATEGORIES, {
    message: "Loại xe không hợp lệ",
  }),
  seats: z
    .number({ message: "Số chỗ phải là số hợp lệ" })
    .int("Số chỗ phải là số nguyên")
    .min(2, "Số chỗ tối thiểu là 2")
    .max(16, "Số chỗ tối đa là 16"),
  transmission: z.enum(CAR_TRANSMISSIONS, {
    message: "Hộp số không hợp lệ",
  }),
  fuelType: z.enum(CAR_FUEL_TYPES, {
    message: "Loại nhiên liệu không hợp lệ",
  }),
  plateNumber: z
    .string()
    .trim()
    .min(5, "Biển số xe phải có ít nhất 5 ký tự")
    .max(20, "Biển số xe tối đa 20 ký tự"),
  pricePerDay: z
    .number({ message: "Giá thuê/ngày phải là số hợp lệ" })
    .int("Giá thuê/ngày phải là số nguyên (VND)")
    .min(
      MIN_CAR_PRICE_PER_DAY,
      "Giá thuê tối thiểu là 100.000đ/ngày",
    )
    .max(
      MAX_CAR_PRICE_PER_DAY,
      "Giá thuê tối đa là 50.000.000đ/ngày",
    ),
  images: z
    .array(z.string().trim().min(1, "Đường dẫn ảnh không hợp lệ"))
    .min(1, "Vui lòng chọn ít nhất 1 hình ảnh xe")
    .max(MAX_CAR_IMAGES, `Tối đa ${MAX_CAR_IMAGES} hình ảnh cho mỗi xe`),
  description: z
    .string()
    .trim()
    .min(10, "Mô tả xe phải có ít nhất 10 ký tự")
    .max(2000, "Mô tả xe tối đa 2000 ký tự"),
  status: z.enum(CAR_STATUSES, {
    message: "Trạng thái xe không hợp lệ",
  }),
});

export type CarFormValues = z.infer<typeof carSchema>;
