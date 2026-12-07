"use client";

import { FileText, Printer } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ROUTES } from "@/constants/routes";
import { tripCountLabel } from "@/features/trips/lib/trips-print";
import { getLocaleFromPathname, useT } from "@/i18n/use-t";
import { localizedHref } from "@/lib/localized-href";

export interface TripsPrintButtonProps {
  /** Table page on screen. */
  page: number;
  pageSize: number;
  /** Rows the current search matches. */
  total: number;
  /** Active search term, so the printed page holds the rows on screen. */
  search?: string;
}

/** "Print PDF" for the trips table: the whole list, or only the page on screen. */
export function TripsPrintButton({ page, pageSize, total, search }: TripsPrintButtonProps) {
  const t = useT();
  const pathname = usePathname();
  const locale = getLocaleFromPathname(pathname ?? null);
  const dir = locale === "ar" ? "rtl" : "ltr";
  const [open, setOpen] = useState(false);

  const pageRows = Math.max(0, Math.min(pageSize, total - (page - 1) * pageSize));

  function openPrint(scope: "all" | "page") {
    const params = new URLSearchParams({ scope });
    if (scope === "page") {
      params.set("page", String(page));
      params.set("per_page", String(pageSize));
    }
    if (search?.trim()) params.set("search", search.trim());
    window.open(
      `${localizedHref(locale, ROUTES.tripsPrint)}?${params.toString()}`,
      "_blank",
      "noopener",
    );
    setOpen(false);
  }

  return (
    <>
      <Button type="button" variant="outline" onClick={() => setOpen(true)} disabled={total === 0}>
        <Printer className="h-4 w-4" />
        {t("trips.printPdf")}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent dir={dir} className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t("trips.printDialogTitle")}</DialogTitle>
            <DialogDescription>{t("trips.printDialogDescription")}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <Button
              type="button"
              variant="outline"
              className="h-auto justify-start gap-3 py-3 text-start"
              onClick={() => openPrint("all")}
            >
              <FileText className="h-4 w-4 shrink-0 text-primary" />
              <span className="flex flex-col">
                <span className="font-medium">{t("trips.printAll")}</span>
                <span className="text-xs font-normal text-muted-foreground">
                  {tripCountLabel(t, total)} · {t("trips.printAllPages")}
                </span>
              </span>
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-auto justify-start gap-3 py-3 text-start"
              disabled={pageRows === 0}
              onClick={() => openPrint("page")}
            >
              <FileText className="h-4 w-4 shrink-0 text-primary" />
              <span className="flex flex-col">
                <span className="font-medium">{t("trips.printCurrentPage")}</span>
                <span className="text-xs font-normal text-muted-foreground">
                  {tripCountLabel(t, pageRows)} · {t("trips.printPage")} {page}
                </span>
              </span>
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
