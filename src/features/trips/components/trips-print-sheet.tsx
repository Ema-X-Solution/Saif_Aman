import { APP_NAME_AR, APP_NAME_EN } from "@/constants/app";
import type { TripsPrintColumn } from "@/features/trips/lib/trips-print";

export interface TripsPrintSheetMeta {
  /** Sheet heading, e.g. "قائمة الرحلات". */
  title: string;
  /** School line in the header. */
  school: string;
  /** Print date line. */
  date: string;
  /** Trip count line. */
  count: string;
  /** Active search line, when the printed set is filtered. */
  search?: string;
}

interface TripsPrintSheetProps {
  columns: TripsPrintColumn[];
  rows: string[][];
  meta: TripsPrintSheetMeta;
  /** "صفحة 1 من 54" */
  pageLabel: string;
  /** What this set covers: every trip, or one page. */
  scopeLabel: string;
  dir: "rtl" | "ltr";
}

/** One A4 landscape sheet: branded header, the trips table, and a numbered footer. */
export function TripsPrintSheet({
  columns,
  rows,
  meta,
  pageLabel,
  scopeLabel,
  dir,
}: TripsPrintSheetProps) {
  return (
    <section className="print-sheet print-color-exact" dir={dir}>
      <header className="flex items-start justify-between gap-6 border-b-[3px] border-[#e3a825] bg-[#091f3a] px-4 py-3 text-white">
        <div className="flex items-center gap-3">
          <span className="rounded-md bg-white px-2 py-1">
            {/* eslint-disable-next-line @next/next/no-img-element -- static SVG lockup, printed as-is */}
            <img src="/Logo.svg" alt="" className="h-10 w-auto" />
          </span>
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#f7cf6a]">
              {APP_NAME_EN} · {APP_NAME_AR}
            </p>
            <h1 className="text-[15px] font-bold leading-tight">{meta.title}</h1>
          </div>
        </div>
        <div className="shrink-0 text-[10px] leading-[1.7] text-[#fae3a6]">
          <p className="font-semibold text-white">{meta.school}</p>
          <p>{meta.date}</p>
          <p>{meta.count}</p>
          {meta.search ? <p>{meta.search}</p> : null}
        </div>
      </header>

      <div className="mt-2 min-h-0 flex-1">
        <table className="print-table w-full border-collapse text-[9.5px]">
          <colgroup>
            {columns.map((column) => (
              <col key={column.key} style={{ width: column.width }} />
            ))}
          </colgroup>
          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className="border border-[#12395e] bg-[#12395e] px-2 text-start text-[9.5px] font-semibold text-white"
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex} className={rowIndex % 2 === 1 ? "bg-[#f7f9fc]" : "bg-white"}>
                {row.map((cell, cellIndex) => (
                  <td
                    key={cellIndex}
                    className="border border-[#e2e8f0] px-2 text-start align-middle text-[#0f172a]"
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <footer className="mt-2 flex items-center justify-between border-t border-[#e2e8f0] pt-1 text-[9px] text-[#475569]">
        <span>
          {APP_NAME_EN} · {APP_NAME_AR}
        </span>
        <span className="font-semibold text-[#091f3a]">{pageLabel}</span>
        <span>{scopeLabel}</span>
      </footer>
    </section>
  );
}
