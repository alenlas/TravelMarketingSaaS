import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatDateTime } from "@/lib/utils";
import { getCoarsePercent, getOccupancyInfo } from "@/lib/occupancy";
import { StatusBadge } from "@/components/StatusBadge";
import { OccupancyBar } from "@/components/OccupancyBar";
import { BookingHistoryChart, type BookingHistoryPoint } from "@/components/BookingHistoryChart";

type Props = {
  params: Promise<{ id: string }>;
};

export const revalidate = 0;

function getTrendLabel(ratio: number) {
  if (ratio <= 0.45) return "rückläufig";
  if (ratio <= 0.7) return "stabil";
  return "steigend";
}

function getDaysUntil(startTime: Date) {
  const now = new Date();
  const msDiff = startTime.getTime() - now.getTime();
  const days = Math.max(0, Math.ceil(msDiff / (1000 * 60 * 60 * 24)));
  return days;
}

export default async function TourOverviewPage({ params }: Props) {
  const { id } = await params;

  const tour = await prisma.tour.findUnique({
    where: { id },
    include: {
      bookingHistory: {
        orderBy: { recordedAt: "asc" },
      },
    },
  });

  if (!tour) {
    notFound();
  }

  const occupancy = getOccupancyInfo(tour.capacity, tour.bookedCount);
  const daysUntil = getDaysUntil(tour.startTime);
  const trend = getTrendLabel(occupancy.ratio);
  const bookingHistory: BookingHistoryPoint[] =
    tour.bookingHistory?.map((point) => {
      const percent = getCoarsePercent(tour.capacity, point.bookedCount);
      return {
        date: new Intl.DateTimeFormat("de-DE", {
          day: "2-digit",
          month: "2-digit",
        }).format(point.recordedAt),
        value: percent,
      };
    }) ?? [];

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-6 py-10">
      <div className="flex items-center gap-4 text-sm text-slate-600">
        <Link href="/" className="text-slate-500 transition hover:text-slate-900">
          ← Zur Übersicht
        </Link>
        <span>·</span>
        <span>Tour-Details</span>
      </div>

      <section className="rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-sm lg:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Tour</p>
            <h1 className="mt-1 text-3xl font-semibold text-slate-900">{tour.title}</h1>
            <p className="mt-1 text-sm text-slate-500">{formatDateTime(tour.startTime)}</p>
          </div>
          <StatusBadge status={occupancy.status} />
        </div>

        <div className="mt-6 space-y-4">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Buchungsverlauf</p>
            <h2 className="text-lg font-semibold text-slate-900">Verlauf der Nachfrage</h2>
          </div>
          <BookingHistoryChart data={bookingHistory} />
        </div>

        <p className="mt-6 text-base leading-relaxed text-slate-700">{tour.longDescription}</p>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
            <p className="text-xs uppercase tracking-[0.4em] text-slate-400">Auslastung</p>
            <OccupancyBar
              bucket={occupancy.bucket}
              label={occupancy.bucketLabel}
              coarsePercent={occupancy.coarsePercent}
            />
            <p className="mt-2 text-sm text-slate-600">{occupancy.statusLabel}</p>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
            <p className="text-xs uppercase tracking-[0.4em] text-slate-400">Kennzahlen</p>
            <dl className="mt-2 space-y-3 text-sm text-slate-700">
              <div className="flex items-center justify-between">
                <dt className="font-semibold text-slate-500">Auslastung</dt>
                <dd className="font-semibold text-slate-900">
                  ca. {occupancy.coarsePercent}% ({occupancy.bucketLabel})
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="font-semibold text-slate-500">Tage bis zur Tour</dt>
                <dd className="font-semibold text-slate-900">
                  {daysUntil === 0 ? "Heute" : `${daysUntil} Tag${daysUntil === 1 ? "" : "e"}`}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="font-semibold text-slate-500">Trend</dt>
                <dd className="font-semibold capitalize text-slate-900">{trend}</dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-slate-500">
              Alle Werte zeigen nur ungefähre Bereiche, um Buchungszahlen zu schützen.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

