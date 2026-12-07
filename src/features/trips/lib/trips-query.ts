import { matchesSearch } from "@/lib/table-helpers";
import type { Trip } from "@/types/trip";

/** Text a trip row can be found by, so search keeps covering the same fields. */
export function tripSearchText(trip: Trip): string {
  return `${trip.type} ${trip.bus.label} ${trip.bus.plate_number} ${trip.school.name} ${trip.driver.name} ${trip.supervisor.name}`;
}

/** Trips matching a search term. An empty term keeps every trip. */
export function filterTripsBySearch(trips: Trip[], term?: string): Trip[] {
  const trimmed = term?.trim();
  if (!trimmed) return trips;
  return trips.filter((trip) => matchesSearch(tripSearchText(trip), trimmed));
}

/** One page of rows, 1-based page number. */
export function slicePage<T>(rows: T[], page: number, pageSize: number): T[] {
  const start = (Math.max(1, page) - 1) * pageSize;
  return rows.slice(start, start + pageSize);
}
