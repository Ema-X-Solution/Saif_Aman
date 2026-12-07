"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { Car, Clock, School, Users } from "lucide-react";

import RemoteTable, {
  type RemoteColumn,
  type RemoteTableState,
} from "@/components/tables/remote-table";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { TripStudentsPanel } from "@/features/trips/components/trip-students-panel";
import { TripsPrintButton } from "@/features/trips/components/trips-print-button";
import { filterTripsBySearch, slicePage } from "@/features/trips/lib/trips-query";
import { tripsService } from "@/services/trips.service";
import type { Trip } from "@/types/trip";
import { useT } from "@/i18n/use-t";

export function TripsView() {
  const t = useT();
  const [tableState, setTableState] = useState<RemoteTableState>({
    page: 1,
    pageSize: 25,
    total: 0,
    lastPage: 1,
    search: "",
  });

  // Search has to cover every trip, not just the page on screen, so it reads
  // the full list once. Cached in a ref: paging through results reuses it.
  const allTripsRef = useRef<Promise<Trip[]> | null>(null);

  const loadAllTrips = useCallback(() => {
    if (!allTripsRef.current) {
      allTripsRef.current = tripsService.listAll().catch((error) => {
        allTripsRef.current = null;
        throw error;
      });
    }
    return allTripsRef.current;
  }, []);

  const fetcher = useCallback(
    async ({ page, pageSize, search }: { page: number; pageSize: number; search?: string }) => {
      const term = search?.trim();
      if (term) {
        const matches = filterTripsBySearch(await loadAllTrips(), term);
        return { data: slicePage(matches, page, pageSize), total: matches.length };
      }

      const res = await tripsService.list({ page, per_page: pageSize });
      return {
        data: res.data,
        total: res.meta?.total ?? res.data.length,
        lastPage: res.meta?.last_page ?? 1,
        pageSizeUsedByServer: res.meta?.per_page,
      };
    },
    [loadAllTrips],
  );

  const columns = useMemo<RemoteColumn<Trip>[]>(
    () => [
      {
        key: "type",
        header: t("common.type"),
        render: (trip) => (
          <Badge variant="outline">{trip.type === "going" ? "Going" : "Back"}</Badge>
        ),
      },
      {
        key: "bus",
        header: t("buses.bus"),
        render: (trip) => (
          <div className="flex items-center gap-2">
            <Car className="h-4 w-4 text-muted-foreground" />
            <div>
              <div className="font-medium">{trip.bus.label}</div>
              <div className="text-xs text-muted-foreground">{trip.bus.plate_number}</div>
            </div>
          </div>
        ),
      },
      {
        key: "school",
        header: t("schools.school"),
        render: (trip) => (
          <div className="flex items-center gap-2">
            <School className="h-4 w-4 text-muted-foreground" />
            <div className="font-medium">{trip.school.name}</div>
          </div>
        ),
      },
      {
        key: "driver",
        header: t("common.driver"),
        render: (trip) => (
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            <div>
              <div className="font-medium">{trip.driver.name}</div>
              <div className="text-xs text-muted-foreground">{trip.driver.phone}</div>
            </div>
          </div>
        ),
      },
      {
        key: "supervisor",
        header: t("common.supervisor"),
        render: (trip) => (
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            <div>
              <div className="font-medium">{trip.supervisor.name}</div>
              <div className="text-xs text-muted-foreground">{trip.supervisor.phone}</div>
            </div>
          </div>
        ),
      },
      {
        key: "students",
        header: t("schools.students"),
        render: (trip) => (
          <div>
            {trip.students.length} {t("schools.students").toLowerCase()}
          </div>
        ),
      },
      {
        key: "startedAt",
        header: t("trips.startedAt"),
        render: (trip) => (
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            {new Date(trip.startedAt).toLocaleString()}
          </div>
        ),
      },
      {
        key: "endedAt",
        header: t("trips.endedAt"),
        render: (trip) => (
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            {trip.endedAt ? new Date(trip.endedAt).toLocaleString() : "—"}
          </div>
        ),
      },
    ],
    [t],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("trips.title")}
        description={t("trips.description")}
        actions={
          <TripsPrintButton
            page={tableState.page}
            pageSize={tableState.pageSize}
            total={tableState.total}
            search={tableState.search}
          />
        }
      />
      <RemoteTable<Trip>
        columns={columns}
        fetcher={fetcher}
        onStateChange={setTableState}
        initialPageSize={25}
        pageSizeOptions={[10, 25, 50]}
        searchPlaceholder={t("trips.searchTrips")}
        renderSubComponent={(trip) => <TripStudentsPanel trip={trip} />}
      />
    </div>
  );
}
