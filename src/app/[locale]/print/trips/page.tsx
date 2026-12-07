import type { Metadata } from "next";

import { AuthGate } from "@/features/auth/components/auth-gate";
import { TripsPrintView } from "@/features/trips/components/trips-print-view";
import { getMessages } from "@/lib/locale-messages";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function positiveNumber(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: getMessages(locale).trips.printSheetTitle,
    robots: { index: false, follow: false },
  };
}

/** Print-only trips page, opened from the trips table with `?scope=all|page`. */
export default async function TripsPrintPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const query = await searchParams;
  const scope = firstValue(query.scope) === "page" ? "page" : "all";

  return (
    <AuthGate>
      <TripsPrintView
        scope={scope}
        page={positiveNumber(firstValue(query.page), 1)}
        pageSize={positiveNumber(firstValue(query.per_page), 25)}
        search={firstValue(query.search)}
      />
    </AuthGate>
  );
}
