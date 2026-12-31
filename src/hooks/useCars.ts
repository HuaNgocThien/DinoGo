import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createCar,
  CreateCarInput,
  getActiveCars,
  getAllCars,
  getCarById,
  updateCar,
  UpdateCarInput,
  updateCarStatus,
} from "../services/carService";
import { CarStatus } from "../types";

export const carKeys = {
  all: ["cars"] as const,
  active: () => [...carKeys.all, "active"] as const,
  adminList: () => [...carKeys.all, "admin"] as const,
  detail: (carId: string) => [...carKeys.all, "detail", carId] as const,
};

export function useActiveCars() {
  return useQuery({
    queryKey: carKeys.active(),
    queryFn: getActiveCars,
  });
}

export function useAllCars() {
  return useQuery({
    queryKey: carKeys.adminList(),
    queryFn: getAllCars,
  });
}

export function useCarDetail(carId: string | undefined) {
  return useQuery({
    queryKey: carKeys.detail(carId ?? ""),
    queryFn: () => getCarById(carId as string),
    enabled: Boolean(carId),
  });
}

export function useCreateCar() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      input,
      predefinedId,
    }: {
      input: CreateCarInput;
      predefinedId?: string;
    }) => createCar(input, predefinedId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: carKeys.all });
    },
  });
}

export function useUpdateCar() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      carId,
      input,
    }: {
      carId: string;
      input: UpdateCarInput;
    }) => updateCar(carId, input),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: carKeys.all });
      void queryClient.invalidateQueries({
        queryKey: carKeys.detail(variables.carId),
      });
    },
  });
}

export function useUpdateCarStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ carId, status }: { carId: string; status: CarStatus }) =>
      updateCarStatus(carId, status),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: carKeys.all });
      void queryClient.invalidateQueries({
        queryKey: carKeys.detail(variables.carId),
      });
    },
  });
}
