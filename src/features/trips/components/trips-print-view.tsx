"use client";

import { ArrowRight, Printer } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { TripsPrintSheet } from "@/features/trips/components/trips-print-sheet";
import {
  TRIPS_PRINT_ROWS_PER_SHEET,
  sheetCountLabel,
  tripCountLabel,
  tripPrintCells,
  tripSchoolNames,
  tripsPrintColumns,
} from "@/features/trips/lib/trips-print";
import { filterTripsBySearch, slicePage } from "@/features/trips/lib/trips-query";
import { getLocaleFromPathname, useT } from "@/i18n/use-t";
import { chunkRows } from "@/lib/chunk-rows";
import { getAxiosErrorMessage } from "@/lib/http-error-message";
import { localizedHref } from "@/lib/localized-href";
import { tripsService } from "@/services/trips.service";
import type { Trip } from "@/types/trip";

export interface TripsPrintViewProps {
  scope: "all" | "page";
  /** Current table page, used when `scope` is "page". */
  page: number;
  pageSize: number;
  search?: string;
}

type LoadState =
  | { status: "loading" }
  | { status: "ready"; trips: Trip[] }
  | { status: "error"; message: string };

/** Print-only trips page: every trip or the page on screen, laid out as A4 sheets. */
export function TripsPrintView({ scope, page, pageSize, search }: TripsPrintViewProps) {
  const t = useT();
  const router = useRouter();
  const pathname = usePathname();
  const locale = getLocaleFromPathname(pathname ?? null);
  const dir = locale === "ar" ? "rtl" : "ltr";
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const printedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    setState({ status: "loading" });
    (async () => {
      try {
        const term = search?.trim();
        let trips: Trip[];
        if (scope === "page" && !term) {
          // One request is enough: the page on screen comes straight from the API.
          const res = await tripsService.list({ page, per_page: pageSize });
          trips = res.data;
        } else {
          // Search runs over every trip, so the page slice is cut from the full set.
          const all = await tripsService.listAll();
          const matches = filterTripsBySearch(all, term);
          trips = scope === "page" ? slicePage(matches, page, pageSize) : matches;
        }
        if (!cancelled) setState({ status: "ready", trips });
      } catch (error) {
        if (!cancelled) setState({ status: "error", message: getAxiosErrorMessage(error) });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [scope, page, pageSize, search]);

  const columns = useMemo(() => tripsPrintColumns(t), [t]);

  const sheets = useMemo(() => {
    if (state.status !== "ready" || state.trips.length === 0) return [];
    return chunkRows(state.trips, TRIPS_PRINT_ROWS_PER_SHEET).map((chunk) =>
      chunk.map((trip) => tripPrintCells(trip, locale)),
    );
  }, [state, locale]);

  // Open the print dialog once the sheets and the logo have painted. The
  // toolbar button stays available for a second copy.
  useEffect(() => {
    if (state.status !== "ready" || printedRef.current) return;
    printedRef.current = true;
    let cancelled = false;
    (async () => {
      await document.fonts.ready.catch(() => undefined);
      await Promise.all(
        Array.from(document.images).map((image) =>
          typeof image.decode === "function" ? image.decode().catch(() => undefined) : Promise.resolve(),
        ),
      );
      if (!cancelled) window.print();
    })();
    return () => {
      cancelled = true;
    };
  }, [state.status]);

  const trips = state.status === "ready" ? state.trips : [];
  const schoolNames = tripSchoolNames(trips);
  const schoolLabel =
    schoolNames.length > 1
      ? `${t("trips.printAllSchools")} · ${schoolNames.length}`
      : schoolNames[0] ?? t("trips.printAllSchools");
  const printedAt = new Date().toLocaleString(locale === "ar" ? "ar-EG-u-nu-latn" : "en-GB", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
  const scopeLabel =
    scope === "all" ? t("trips.printAll") : `${t("trips.printCurrentPage")} (${page})`;

  return (
    <div className="min-h-screen bg-muted/40 print:bg-white" dir={dir}>
      <div className="sticky top-0 z-10 border-b border-border bg-background/95 px-4 py-3 backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-foreground">{t("trips.printSheetTitle")}</p>
            <p className="text-xs text-muted-foreground">
              {state.status === "ready"
                ? `${tripCountLabel(t, trips.length)} · ${sheetCountLabel(t, sheets.length)}`
                : t("trips.printPreparing")}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push(localizedHref(locale, ROUTES.trips))}
            >
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              {t("trips.printBack")}
            </Button>
            <Button type="button" onClick={() => window.print()} disabled={state.status !== "ready"}>
              <Printer className="h-4 w-4" />
              {t("trips.printAction")}
            </Button>
          </div>
        </div>
      </div>

      {state.status === "loading" ? (
        <p className="p-10 text-center text-sm text-muted-foreground">{t("trips.printPreparing")}</p>
      ) : null}

      {state.status === "error" ? (
        <p className="p-10 text-center text-sm text-destructive">{state.message}</p>
      ) : null}

      {state.status === "ready" && sheets.length === 0 ? (
        <p className="p-10 text-center text-sm text-muted-foreground">{t("table.noRecords")}</p>
      ) : null}

      <div className="flex flex-col items-center gap-6 py-6 print:gap-0 print:py-0">
        {sheets.map((rows, index) => (
          <TripsPrintSheet
            key={index}
            columns={columns}
            rows={rows}
            dir={dir}
            pageLabel={`${t("trips.printPage")} ${index + 1} ${t("table.of")} ${sheets.length}`}
            scopeLabel={scopeLabel}
            meta={{
              title: t("trips.printSheetTitle"),
              school: schoolLabel,
              date: `${t("trips.printDate")}: ${printedAt}`,
              count: `${t("trips.printCount")}: ${tripCountLabel(t, trips.length)}`,
              search: search?.trim()
                ? `${t("trips.printSearch")}: ${search.trim()}`
                : undefined,
            }}
          />
        ))}
      </div>
    </div>
  );
}
