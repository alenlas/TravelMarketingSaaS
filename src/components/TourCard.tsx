import Link from "next/link";
import type { Tour } from "@prisma/client";
import { getOccupancyInfo } from "@/lib/occupancy";
import { formatDateTime, truncateText } from "@/lib/utils";
import { StatusBadge } from "@/components/StatusBadge";
import { OccupancyBar } from "@/components/OccupancyBar";

type Props = {
  tour: Tour;
};

export function TourCard({ tour }: Props) {
  const capacity = tour.capacity ?? 0;
  const bookedCount = tour.bookedCount ?? 0;
  const occupancy = getOccupancyInfo(capacity, bookedCount);
  const startLabel = tour.startTime ? formatDateTime(tour.startTime) : "Termin folgt";
  const teaser = truncateText(
    tour.shortDescription ?? tour.longDescription ?? "Weitere Details folgen in Kürze.",
    150,
  );

  return (
    <article className="flex flex-col rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-sm transition hover:shadow-lg">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-500">{startLabel}</p>
          <h3 className="mt-1 text-xl font-semibold text-slate-900">{tour.title}</h3>
        </div>
        <StatusBadge status={occupancy.status} />
      </div>

      <p className="mt-4 text-sm text-slate-600">{teaser}</p>

      <div className="mt-4">
        <OccupancyBar
          bucket={occupancy.bucket}
          label={occupancy.bucketLabel}
          coarsePercent={occupancy.coarsePercent}
        />
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href={`/tours/${tour.id.toString()}`}
          className="inline-flex flex-1 items-center justify-center rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 md:flex-none"
        >
          Details
        </Link>
        <Link
          href={`/tours/${tour.id.toString()}/campaign`}
          className="inline-flex flex-1 items-center justify-center rounded-full border border-slate-900 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-900 hover:text-white md:flex-none"
        >
          Marketing erzeugen
        </Link>
      </div>
    </article>
  );
}

