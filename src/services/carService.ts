import {
  collection,
  doc,
  FieldValue,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { db, storage } from "./firebase";
import { CarDoc, CarStatus } from "../types";

const CARS_COLLECTION = "cars";
const MAX_CAR_IMAGE_WIDTH = 1200;
const IMAGE_COMPRESS_QUALITY = 0.7;

export type CreateCarInput = Omit<CarDoc, "id" | "createdAt" | "updatedAt">;
export type UpdateCarInput = Partial<CreateCarInput>;

export type CarImageUploadInput =
  | string
  | {
      uri: string;
      width?: number;
    };

type CreateCarPayload = Omit<CarDoc, "createdAt" | "updatedAt"> & {
  createdAt: FieldValue;
  updatedAt: FieldValue;
};

function getTimestampMillis(ts: Timestamp | undefined): number {
  if (ts && typeof ts.toMillis === "function") {
    return ts.toMillis();
  }
  return 0;
}

function sortCarsByNewest(cars: CarDoc[]): CarDoc[] {
  return [...cars].sort(
    (a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt),
  );
}

function isRemoteUrl(uri: string): boolean {
  return /^https?:\/\//i.test(uri.trim());
}

/**
 * Fetches all cars with status === "active" for Guest/User browsing.
 * Client-side sorting avoids composite index overhead for single-fleet scale (20-100 cars).
 */
export async function getActiveCars(): Promise<CarDoc[]> {
  const carsRef = collection(db, CARS_COLLECTION);
  const q = query(carsRef, where("status", "==", "active"));
  const snapshot = await getDocs(q);

  const cars = snapshot.docs.map((docSnap) => ({
    ...(docSnap.data() as CarDoc),
    id: docSnap.id,
  }));

  return sortCarsByNewest(cars);
}

/**
 * Fetches all cars regardless of operational status for Admin fleet management.
 */
export async function getAllCars(): Promise<CarDoc[]> {
  const carsRef = collection(db, CARS_COLLECTION);
  const snapshot = await getDocs(carsRef);

  const cars = snapshot.docs.map((docSnap) => ({
    ...(docSnap.data() as CarDoc),
    id: docSnap.id,
  }));

  return sortCarsByNewest(cars);
}

/**
 * Fetches a single car document by ID.
 */
export async function getCarById(carId: string): Promise<CarDoc | null> {
  const carRef = doc(db, CARS_COLLECTION, carId);
  const docSnap = await getDoc(carRef);

  if (!docSnap.exists()) {
    return null;
  }

  return {
    ...(docSnap.data() as CarDoc),
    id: docSnap.id,
  };
}

/**
 * Generates a new Firestore car document ID ahead of time (useful for storage upload paths).
 */
export function generateCarId(): string {
  return doc(collection(db, CARS_COLLECTION)).id;
}

/**
 * Creates a new car document in Firestore.
 */
export async function createCar(
  input: CreateCarInput,
  predefinedId?: string,
): Promise<CarDoc> {
  const carRef = predefinedId
    ? doc(db, CARS_COLLECTION, predefinedId)
    : doc(collection(db, CARS_COLLECTION));

  const normalized: Omit<CarDoc, "createdAt" | "updatedAt"> = {
    id: carRef.id,
    name: input.name.trim(),
    brand: input.brand.trim(),
    year: Math.round(input.year),
    branch: input.branch.trim(),
    category: input.category,
    seats: input.seats,
    transmission: input.transmission,
    fuelType: input.fuelType,
    plateNumber: input.plateNumber.trim().toUpperCase(),
    pricePerDay: Math.round(input.pricePerDay),
    images: input.images.map((url) => url.trim()),
    description: input.description.trim(),
    status: input.status,
  };

  const payload: CreateCarPayload = {
    ...normalized,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(carRef, payload);

  const now = Timestamp.now();
  return {
    ...normalized,
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Updates editable car fields in Firestore.
 */
export async function updateCar(
  carId: string,
  input: UpdateCarInput,
): Promise<void> {
  const carRef = doc(db, CARS_COLLECTION, carId);
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (input.name !== undefined) payload.name = input.name.trim();
  if (input.brand !== undefined) payload.brand = input.brand.trim();
  if (input.year !== undefined) payload.year = Math.round(input.year);
  if (input.branch !== undefined) payload.branch = input.branch.trim();
  if (input.category !== undefined) payload.category = input.category;
  if (input.seats !== undefined) payload.seats = input.seats;
  if (input.transmission !== undefined)
    payload.transmission = input.transmission;
  if (input.fuelType !== undefined) payload.fuelType = input.fuelType;
  if (input.plateNumber !== undefined) {
    payload.plateNumber = input.plateNumber.trim().toUpperCase();
  }
  if (input.pricePerDay !== undefined) {
    payload.pricePerDay = Math.round(input.pricePerDay);
  }
  if (input.images !== undefined) {
    payload.images = input.images.map((url) => url.trim());
  }
  if (input.description !== undefined) {
    payload.description = input.description.trim();
  }
  if (input.status !== undefined) payload.status = input.status;

  await updateDoc(carRef, payload);
}

/**
 * Updates only the operational status of a car (Soft Delete = "inactive").
 */
export async function updateCarStatus(
  carId: string,
  status: CarStatus,
): Promise<void> {
  const carRef = doc(db, CARS_COLLECTION, carId);
  await updateDoc(carRef, {
    status,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Compresses and resizes a local car image (max width 1200px, JPEG quality 0.7)
 * using the Expo SDK 57 ImageManipulator API before Firebase Storage upload.
 */
export async function compressCarImage(
  uri: string,
  originalWidth?: number,
): Promise<string> {
  const context = ImageManipulator.manipulate(uri);

  if (originalWidth === undefined || originalWidth > MAX_CAR_IMAGE_WIDTH) {
    context.resize({ width: MAX_CAR_IMAGE_WIDTH });
  }

  let renderedImage: Awaited<ReturnType<typeof context.renderAsync>> | null =
    null;

  try {
    renderedImage = await context.renderAsync();
    const saved = await renderedImage.saveAsync({
      compress: IMAGE_COMPRESS_QUALITY,
      format: SaveFormat.JPEG,
    });
    return saved.uri;
  } finally {
    renderedImage?.release();
    context.release();
  }
}

/**
 * Compresses a single local image and uploads it to Firebase Storage under cars/{carId}/.
 */
export async function uploadCarImage(
  uri: string,
  carId: string,
  originalWidth?: number,
): Promise<string> {
  const compressedUri = await compressCarImage(uri, originalWidth);
  const response = await fetch(compressedUri);

  if (!response.ok) {
    throw new Error("Không thể đọc tệp ảnh đã nén để tải lên.");
  }

  const blob = await response.blob();
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  const storageRef = ref(storage, `${CARS_COLLECTION}/${carId}/${fileName}`);

  await uploadBytes(storageRef, blob, {
    contentType: "image/jpeg",
  });

  return getDownloadURL(storageRef);
}

/**
 * Uploads any local images while keeping existing remote http(s) URLs untouched.
 */
export async function uploadCarImages(
  items: CarImageUploadInput[],
  carId: string,
): Promise<string[]> {
  return Promise.all(
    items.map((item) => {
      const uri = typeof item === "string" ? item : item.uri;
      const width = typeof item === "string" ? undefined : item.width;

      if (isRemoteUrl(uri)) {
        return Promise.resolve(uri.trim());
      }

      return uploadCarImage(uri, carId, width);
    }),
  );
}
