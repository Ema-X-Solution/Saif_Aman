import type { AppLocale } from "@/constants/app";
import type { Trip } from "@/types/trip";

/** Trip rows that fit on one printed A4 landscape sheet at the print row height. */
export const TRIPS_PRINT_ROWS_PER_SHEET = 18;

export type PrintTranslate = (key: string) => string;

export interface TripsPrintColumn {
  key: string;
  header: string;
  /** Column width, as a percentage of the sheet table. */
  width: string;
}

/** Same columns the trips table shows on screen, sized for A4 landscape. */
export function tripsPrintColumns(t: PrintTranslate): TripsPrintColumn[] {
  return [
    { key: "type", header: t("common.type"), width: "6%" },
    { key: "bus", header: t("buses.bus"), width: "12%" },
    { key: "school", header: t("schools.school"), width: "14%" },
    { key: "driver", header: t("common.driver"), width: "16.5%" },
    { key: "supervisor", header: t("common.supervisor"), width: "16.5%" },
    { key: "students", header: t("schools.students"), width: "6%" },
    { key: "startedAt", header: t("trips.startedAt"), width: "14.5%" },
    { key: "endedAt", header: t("trips.endedAt"), width: "14.5%" },
  ];
}

/** Date and time in the print locale, with Latin digits so columns stay aligned. */
export function formatPrintDateTime(value: string | null, locale: AppLocale): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(locale === "ar" ? "ar-EG-u-nu-latn" : "en-GB", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** One row of print cells, in the same order as `tripsPrintColumns`. */
export function tripPrintCells(trip: Trip, locale: AppLocale): string[] {
  return [
    trip.type === "going" ? "Going" : "Back",
    `${trip.bus.label} · ${trip.bus.plate_number}`,
    trip.school.name,
    `${trip.driver.name} · ${trip.driver.phone}`,
    `${trip.supervisor.name} · ${trip.supervisor.phone}`,
    String(trip.students.length),
    formatPrintDateTime(trip.startedAt, locale),
    formatPrintDateTime(trip.endedAt, locale),
  ];
}

/** Distinct school names in the printed set, so the header can name them. */
export function tripSchoolNames(trips: Trip[]): string[] {
  return [...new Set(trips.map((trip) => trip.school.name).filter(Boolean))];
}

/** "800 trips" / "1 trip". */
export function tripCountLabel(t: PrintTranslate, count: number): string {
  return `${count} ${t(count === 1 ? "trips.printTripsCountOne" : "trips.printTripsCount")}`;
}

/** "45 pages" / "1 page". */
export function sheetCountLabel(t: PrintTranslate, count: number): string {
  return `${count} ${t(count === 1 ? "trips.printPagesCountOne" : "trips.printPagesCount")}`;
}
