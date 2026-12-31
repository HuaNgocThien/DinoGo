import { Timestamp } from "firebase/firestore";

export type UserRole = "user" | "admin";
export type CarCategory =
  | "sedan"
  | "suv"
  | "cuv"
  | "mpv"
  | "hatchback"
  | "electric";
export type Transmission = "automatic" | "manual";
export type FuelType = "petrol" | "diesel" | "electric" | "hybrid";
export type CarStatus = "active" | "maintenance" | "inactive";
export type BookingStatus =
  | "pending"
  | "confirmed"
  | "ongoing"
  | "completed"
  | "rejected"
  | "cancelled";

export interface UserDoc {
  uid: string;
  email: string;
  fullName: string;
  phone: string;
  role: UserRole;
  createdAt: Timestamp;
}

export interface CarDoc {
  id: string;
  name: string;
  brand: string;
  year: number;
  branch: string;
  category: CarCategory;
  seats: number;
  transmission: Transmission;
  fuelType: FuelType;
  plateNumber: string;
  pricePerDay: number;
  images: string[];
  description: string;
  status: CarStatus;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface CarSlotDoc {
  carId: string;
  date: string; // "YYYY-MM-DD"
  bookingId: string;
  userId: string;
  createdAt: Timestamp;
}

export interface CarSnapshot {
  name: string;
  brand: string;
  thumbnail: string;
  plateNumber: string;
}

export interface BookingDoc {
  id: string;
  userId: string;
  carId: string;
  carSnapshot: CarSnapshot;
  startDate: string; // "YYYY-MM-DD"
  endDate: string; // "YYYY-MM-DD"
  slotDates: string[];
  pricePerDay: number;
  totalDays: number;
  totalPrice: number;
  status: BookingStatus;
  cancelReason?: string;
  cancelledBy?: UserRole;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
