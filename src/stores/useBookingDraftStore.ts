import { create } from "zustand";

interface BookingDraftState {
  carId: string | null;
  startDate: string | null; // "YYYY-MM-DD"
  endDate: string | null; // "YYYY-MM-DD"
  setDraft: (draft: {
    carId: string;
    startDate?: string | null;
    endDate?: string | null;
  }) => void;
  setDateRange: (startDate: string | null, endDate: string | null) => void;
  clearDraft: () => void;
}

export const useBookingDraftStore = create<BookingDraftState>((set) => ({
  carId: null,
  startDate: null,
  endDate: null,
  setDraft: ({ carId, startDate = null, endDate = null }) =>
    set({ carId, startDate, endDate }),
  setDateRange: (startDate, endDate) => set({ startDate, endDate }),
  clearDraft: () => set({ carId: null, startDate: null, endDate: null }),
}));
