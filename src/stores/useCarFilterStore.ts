import { create } from "zustand";
import { CarCategory, Transmission } from "../types";
import {
  CarFilterCriteria,
  CarSortKey,
  DEFAULT_CAR_FILTERS,
  PriceRangeKey,
} from "../utils/carFilters";

interface CarFilterState extends CarFilterCriteria {
  setSearchQuery: (query: string) => void;
  setCategory: (category: CarCategory | "all") => void;
  setTransmission: (transmission: Transmission | "all") => void;
  setSeats: (seats: number | "all") => void;
  setPriceRange: (priceRange: PriceRangeKey) => void;
  setSortBy: (sortBy: CarSortKey) => void;
  resetFilters: () => void;
}

export const useCarFilterStore = create<CarFilterState>((set) => ({
  ...DEFAULT_CAR_FILTERS,
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setCategory: (category) => set({ category }),
  setTransmission: (transmission) => set({ transmission }),
  setSeats: (seats) => set({ seats }),
  setPriceRange: (priceRange) => set({ priceRange }),
  setSortBy: (sortBy) => set({ sortBy }),
  resetFilters: () => set({ ...DEFAULT_CAR_FILTERS }),
}));
