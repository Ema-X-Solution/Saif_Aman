"use client";

import { Clock as PickedUp, GraduationCap, Phone, User } from "lucide-react";
import Image from "next/image";

import { Badge } from "@/components/ui/badge";
import { useT } from "@/i18n/use-t";
import type { Trip } from "@/types/trip";

/** Students of one trip, shown inline under the trip row. */
export function TripStudentsPanel({ trip }: { trip: Trip }) {
  const t = useT();

  return (
    <div className="space-y-4">
      <h4 className="font-semibold text-lg">
        {t("schools.students")} ({trip.students.length})
      </h4>
      <div className="grid gap-4">
        {trip.students.map((tripStudent) => (
          <div
            key={tripStudent.trip_student_id}
            className="flex flex-wrap items-center gap-6 p-4 bg-background rounded-lg border border-border"
          >
            <div className="flex items-center gap-4">
              {tripStudent.student.image ? (
                <div className="relative h-16 w-16 rounded-full overflow-hidden border-2 border-border">
                  <Image
                    src={tripStudent.student.image.replace(/`/g, "").trim()}
                    alt={tripStudent.student.name}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
              ) : (
                <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center border-2 border-border">
                  <User className="h-8 w-8 text-muted-foreground" />
                </div>
              )}
              <div className="space-y-1">
                <div className="font-semibold text-lg">{tripStudent.student.name}</div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <GraduationCap className="h-4 w-4" />
                  {typeof tripStudent.student.grade === "object"
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    ? (tripStudent.student.grade as any)?.name || ""
                    : tripStudent.student.grade}
                </div>
              </div>
            </div>

            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <div className="text-xs font-medium text-muted-foreground uppercase">
                  {t("common.parent")}
                </div>
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span>{tripStudent.student.parent.name}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Phone className="h-4 w-4" />
                  {tripStudent.student.parent.phone}
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-xs font-medium text-muted-foreground uppercase">
                  {t("trips.parentStatus")}
                </div>
                <Badge
                  variant="outline"
                  className={
                    tripStudent.parent_status === "approved"
                      ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100"
                      : tripStudent.parent_status === "pending"
                        ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100"
                        : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100"
                  }
                >
                  {tripStudent.parent_status}
                </Badge>
              </div>

              <div className="space-y-1">
                <div className="text-xs font-medium text-muted-foreground uppercase">
                  {t("trips.attendanceStatus")}
                </div>
                <Badge
                  variant="outline"
                  className={
                    tripStudent.attendance_status === "present"
                      ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100"
                      : tripStudent.attendance_status === "absent"
                        ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100"
                        : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100"
                  }
                >
                  {tripStudent.attendance_status}
                </Badge>
              </div>

              <div className="space-y-1">
                <div className="text-xs font-medium text-muted-foreground uppercase">
                  {t("trips.pickedUpAt")}
                </div>
                {tripStudent.picked_up_at ? (
                  <div className="flex items-center gap-2">
                    <PickedUp className="h-4 w-4 text-muted-foreground" />
                    {new Date(tripStudent.picked_up_at).toLocaleString()}
                  </div>
                ) : (
                  <div className="text-muted-foreground">—</div>
                )}
              </div>
            </div>

            {tripStudent.absence_reason && (
              <div className="w-full">
                <div className="text-xs font-medium text-muted-foreground uppercase">
                  {t("trips.absenceReason")}
                </div>
                <div className="text-sm">
                  {typeof tripStudent.absence_reason === "object"
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    ? (tripStudent.absence_reason as any)?.name || ""
                    : tripStudent.absence_reason}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
