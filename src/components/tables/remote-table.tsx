"use client";

import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";

import { Button } from "@/components/ui/button";
import { DataTablePagination } from "@/components/tables/data-table-pagination";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { getLocaleFromPathname, useT } from "@/i18n/use-t";
import { cn } from "@/lib/utils";

/** Milliseconds to wait after the user stops typing before auto-triggering a search fetch. */
const SEARCH_DEBOUNCE_MS = 500;

export type RemoteColumn<T> = {
  key: string;
  header: string;
  className?: string;
  render?: (row: T) => React.ReactNode;
};

export interface RemoteTableState {
  page: number;
  pageSize: number;
  total: number;
  lastPage: number;
  search: string;
}

export interface FetchResult<T> {
  data: T[];
  /** Total number of records across all pages (meta.total) */
  total: number;
  /** Last page number from API (meta.last_page). Falls back to ceil(total/pageSize) if omitted. */
  lastPage?: number;
  /** Rows per page the API really used, when it does not honour the requested size. */
  pageSizeUsedByServer?: number;
}

interface Props<T> {
  columns: RemoteColumn<T>[];
  fetcher: (opts: { page: number; pageSize: number; search?: string }) => Promise<FetchResult<T>>;
  initialPage?: number;
  initialPageSize?: number;
  searchPlaceholder?: string;
  className?: string;
  filtersSlot?: ReactNode;
  pageSizeOptions?: number[];
  /** When provided, clicking a row shows this below it. */
  renderSubComponent?: (row: T) => ReactNode;
  /** Called after each fetch with the table's current page state. */
  onStateChange?: (state: RemoteTableState) => void;
}

export function RemoteTable<T>({
  columns,
  fetcher,
  initialPage = 1,
  initialPageSize = 10,
  searchPlaceholder = "Search...",
  className,
  filtersSlot,
  pageSizeOptions,
  renderSubComponent,
  onStateChange,
}: Props<T>) {
  const t = useT();
  const pathname = usePathname();
  const locale = getLocaleFromPathname(pathname ?? null);
  const dir = locale === "ar" ? "rtl" : "ltr";

  const [page, setPage] = useState(initialPage);
  const [pageSize, setPageSize] = useState(initialPageSize);
  /** Committed search query — sent to the fetcher. */
  const [search, setSearch] = useState("");
  /** Live input draft — reflects what the user is currently typing. */
  const [draft, setDraft] = useState("");
  const [data, setData] = useState<T[]>([]);
  const [total, setTotal] = useState(0);
  const [lastPage, setLastPage] = useState(1);
  const [pageSizeUsedByServer, setPageSizeUsedByServer] = useState<number | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  /** Row whose detail is open. One at a time, cleared whenever the data changes. */
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);

  // Store the latest fetcher in a ref so the data-fetching effect never needs
  // it as a dependency — this prevents infinite re-runs caused by inline
  // arrow functions being recreated on every parent render.
  const fetcherRef = useRef(fetcher);
  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  // Same trick for the state listener, so reporting page state never re-runs a fetch.
  const onStateChangeRef = useRef(onStateChange);
  useEffect(() => {
    onStateChangeRef.current = onStateChange;
  });

  // Re-fetch whenever page, pageSize, or committed search query changes.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetcherRef.current({ page, pageSize, search: search || undefined });
        if (cancelled) return;
        setData(res.data);
        setExpandedRowId(null);
        setTotal(res.total);
        // Use last_page from API meta when available; otherwise compute it.
        const nextLastPage = res.lastPage ?? Math.max(1, Math.ceil(res.total / pageSize));
        setLastPage(nextLastPage);
        setPageSizeUsedByServer(res.pageSizeUsedByServer);
        onStateChangeRef.current?.({
          page,
          pageSize,
          total: res.total,
          lastPage: nextLastPage,
          search: search ?? "",
        });
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [page, pageSize, search]);

  /** Commit the current draft as the active search query and reset to page 1. */
  const commitSearch = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, []);

  // Debounce: auto-commit 500ms after the user stops typing.
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handleInputChange = useCallback(
    (value: string) => {
      setDraft(value);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => commitSearch(value), SEARCH_DEBOUNCE_MS);
    },
    [commitSearch],
  );

  // Clean up the debounce timer on unmount.
  useEffect(() => () => { if (debounceRef.current) clearTimeout(debounceRef.current); }, []);

  const headers = useMemo(
    () => columns.map((c) => (
      <TableHead key={c.key} className={c.className}>{c.header}</TableHead>
    )),
    [columns],
  );

  return (
    <div
      dir={dir}
      className={cn("overflow-hidden rounded-xl border border-border/80 bg-card shadow-sm", className)}
    >
      <div className="p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 items-center gap-2">
            <Input
              placeholder={searchPlaceholder}
              value={draft}
              onChange={(e) => handleInputChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  if (debounceRef.current) clearTimeout(debounceRef.current);
                  commitSearch(draft);
                }
              }}
              aria-label={t("common.search")}
            />
            <Button
              type="button"
              onClick={() => {
                if (debounceRef.current) clearTimeout(debounceRef.current);
                commitSearch(draft);
              }}
            >
              {t("table.searchAction")}
            </Button>
          </div>
          {filtersSlot ? (
            <div className="flex flex-wrap items-center gap-2">{filtersSlot}</div>
          ) : null}
        </div>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>{headers}</TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 10 }).map((_, rowIndex) => (
                <TableRow key={`skeleton-row-${rowIndex}`}>
                  {columns.map((col, colIndex) => (
                    <TableCell key={`skeleton-col-${colIndex}`} className={col.className}>
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : data.length ? (
              data.map((row, i) => {
                const rowId = String((row as { id?: string | number }).id ?? i);
                const isExpanded = expandedRowId === rowId;
                return (
                  <Fragment key={rowId}>
                    <TableRow
                      onClick={
                        renderSubComponent
                          ? () => setExpandedRowId(isExpanded ? null : rowId)
                          : undefined
                      }
                      className={renderSubComponent ? "cursor-pointer hover:bg-accent/50" : undefined}
                    >
                      {columns.map((col) => (
                        <TableCell key={col.key} className={col.className}>
                          {col.render
                            ? col.render(row)
                            : String((row as Record<string, unknown>)[col.key] ?? "")}
                        </TableCell>
                      ))}
                    </TableRow>
                    {isExpanded && renderSubComponent ? (
                      <TableRow>
                        <TableCell colSpan={columns.length} className="p-0">
                          <div className="bg-muted/30 p-4">{renderSubComponent(row)}</div>
                        </TableCell>
                      </TableRow>
                    ) : null}
                  </Fragment>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                  {t("table.noRecords")}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="p-3">
        <DataTablePagination
          page={page}
          pageSize={pageSize}
          totalRows={total}
          lastPage={lastPage}
          pageSizeUsedByServer={pageSizeUsedByServer}
          onPageChange={(p) => setPage(p)}
          onPageSizeChange={(s) => { setPageSize(s); setPage(1); }}
          pageSizeOptions={pageSizeOptions}
        />
      </div>
    </div>
  );
}

export default RemoteTable;
