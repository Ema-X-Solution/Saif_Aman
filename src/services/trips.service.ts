import { http } from "@/services/http";
import type { LaravelPaginator } from "@/types/api";
import type { ApiTrip, Trip } from "@/types/trip";

/** Page size used when the full list is needed (search). */
const ALL_TRIPS_PAGE_SIZE = 100;

function mapTrip(row: ApiTrip): Trip {
  return {
    id: String(row.id),
    type: row.type,
    startedAt: row.started_at,
    endedAt: row.ended_at,
    bus: row.bus,
    school: row.school,
    driver: row.driver,
    supervisor: row.supervisor,
    students: row.students,
  };
}

export interface TripsPage {
  data: Trip[];
  /** Paginator meta: total rows and page count. Absent if the API stops sending it. */
  meta?: LaravelPaginator<ApiTrip>["meta"];
}

export const tripsService = {
  async list(options?: {
    page?: number;
    per_page?: number;
    search?: string;
  }): Promise<TripsPage> {
    const res = await http.get<LaravelPaginator<ApiTrip>>("/trips", {
      params: {
        page: options?.page ?? 1,
        per_page: options?.per_page,
        search: options?.search || undefined,
      },
    });
    return {
      data: (res.data?.data ?? []).map(mapTrip),
      meta: res.data?.meta,
    };
  },

  /** Every trip, one page at a time. Used by search, which must cover all trips. */
  async listAll(): Promise<Trip[]> {
    const first = await tripsService.list({ page: 1, per_page: ALL_TRIPS_PAGE_SIZE });
    const rows = [...first.data];
    const lastPage = first.meta?.last_page ?? 1;
    for (let page = 2; page <= lastPage; page += 1) {
      const next = await tripsService.list({ page, per_page: ALL_TRIPS_PAGE_SIZE });
      rows.push(...next.data);
    }
    return rows;
  },
};
