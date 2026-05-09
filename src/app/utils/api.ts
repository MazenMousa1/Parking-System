/**
 * API Helper — Centralized fetch calls to the backend
 * Uses Vite proxy so all calls go to /api/* (no CORS issues)
 */

const API_BASE = "/api";

export interface SpotData {
  id: number;
  spot_number: string;
  status: "available" | "occupied";
}

export interface ParkedCarData {
  id: number;
  plateNumber: string;
  entryTime: string;
  expectedExitTime: string;
  spotId: number;
  spotNumber?: string;
  status: string;
}

export interface ParkResponse {
  car: ParkedCarData;
  spot: { id: number; spotNumber: string; status: string };
  error?: string;
}

export interface ExitResponse {
  message: string;
  car: ParkedCarData;
  spot: { id: number; spotNumber: string; status: string };
}

export interface NextExitResponse {
  car: ParkedCarData | null;
  message?: string;
}

export const api = {
  /** GET /api/spots — Fetch all parking spots */
  getSpots: async (): Promise<SpotData[]> => {
    const res = await fetch(`${API_BASE}/spots`);
    if (!res.ok) throw new Error("Failed to fetch spots");
    return res.json();
  },

  /** POST /api/park — Park a car (auto-assigns first available spot) */
  parkCar: async (data: {
    plateNumber: string;
    entryTime: string;
    expectedExitTime: string;
  }): Promise<ParkResponse> => {
    const res = await fetch(`${API_BASE}/park`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || "Failed to park car");
    }
    return json;
  },

  /** POST /api/exit/:id — Exit a car by parked_cars id */
  exitCar: async (carId: number): Promise<ExitResponse> => {
    const res = await fetch(`${API_BASE}/exit/${carId}`, {
      method: "POST",
    });
    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || "Failed to exit car");
    }
    return json;
  },

  /** GET /api/next-exit — Get the car with nearest expected exit time */
  getNextExit: async (): Promise<NextExitResponse> => {
    const res = await fetch(`${API_BASE}/next-exit`);
    if (!res.ok) throw new Error("Failed to fetch next exit");
    return res.json();
  },
};
