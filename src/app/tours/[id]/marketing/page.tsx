import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDateTime } from "@/lib/utils";
import { BlurredOccupancyBar } from "@/components/BlurredOccupancyBar";
import { MiniTrendChart } from "@/components/MiniTrendChart";
import { MarketingCtaButton } from "@/components/MarketingCtaButton";

type PageProps = {
  params: Promise<{ id: string }>;
};

type EngagementStat = {
  title: string;
  value: string;
  description: string;
};

const STATUS_META = {
  low: {
    label: "Untergebucht – Marketing nötig",
    description: "Fokus auf schnelle Sichtbarkeit.",
  },
  medium: {
    label: "Moderate Buchung – beobachten",
    description: "Leichte Impulse genügen aktuell.",
  },
  high: {
    label: "Gut gebucht – keine Aktion",
    description: "Nur Monitoring notwendig.",
  },
} as const;

function getStatusMeta(fillRate: number | null) {
  if (fillRate === null) return STATUS_META.medium;
  if (fillRate < 0.3) return STATUS_META.low;
  if (fillRate < 0.7) return STATUS_META.medium;
  return STATUS_META.high;
}

function getMonthsSeries(startDate: Date) {
  const months: { key: string; date: Date; label: string }[] = [];
  const base = new Date(startDate);
  base.setDate(1);
  for (let i = 0; i < 12; i += 1) {
    const d = new Date(base);
    d.setMonth(base.getMonth() + i);
    const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
    const label = d.toLocaleDateString("de-DE", { month: "short" });
    months.push({ key, date: d, label });
  }
  return months;
}

function sumBookingsByMonth(
  series: ReturnType<typeof getMonthsSeries>,
  records: { recordedAt: Date; bookedCount: number }[],
) {
  const map = new Map<string, number>();
  records.forEach((record) => {
    const key = `${record.recordedAt.getFullYear()}-${record.recordedAt.getMonth() + 1}`;
    map.set(key, (map.get(key) ?? 0) + record.bookedCount);
  });
  return series.map((month) => ({
    label: month.label,
    value: map.get(month.key) ?? 0,
    key: month.key,
  }));
}

function buildEngagementStats(): EngagementStat[] {
  return [
    {
      title: "Newsletter",
      value: "120 Klicks",
      description: "Öffnungsrate 42% · CTR 8.5%",
    },
    {
      title: "Social Ads",
      value: "3.5k Impressions",
      description: "CTR 3.1% · CPM 5,20 €",
    },
    {
      title: "Webseite",
      value: "980 Seitenaufrufe",
      description: "Avg. Zeit 1:24 min · Absprungrate 37%",
    },
  ];
}

function buildNextSteps(fillRate: number | null, expected: number): string[] {
  if (fillRate === null || fillRate < expected) {
    return [
      "Social Ads Budget kurzfristig erhöhen",
      "Newsletter-Slot mit Highlight-Teaser planen",
      "Bildmaterial für jüngere Zielgruppe testen",
    ];
  }
  if (fillRate < 0.8) {
    return [
      "Moderate Social-Präsenz halten",
      "Leichte Reminder für Partner & Multiplikator:innen",
      "Reichweitenstarke Stories sichern",
    ];
  }
  return [
    "Erfolgskampagne dokumentieren",
    "Ähnliche Zielgruppen ausprobieren",
    "Testimonial-Content für spätere Spots sammeln",
  ];
}

export const revalidate = 0;

export default async function TourMarketingPage({ params }: PageProps) {
  const { id } = await params;

  let tourId: bigint;
  try {
    tourId = BigInt(id);
  } catch {
    notFound();
  }

  const now = new Date();
  const windowStart = new Date(now);
  windowStart.setMonth(windowStart.getMonth() - 11);
  windowStart.setDate(1);
  windowStart.setHours(0, 0, 0, 0);

  const tour = await prisma.tour.findUnique({
    where: { id: tourId },
  });

  if (!tour) {
    notFound();
  }

  const bookingHistory = await prisma.bookingHistory.findMany({
    where: {
      tourId,
      recordedAt: { gte: windowStart },
    },
    orderBy: { recordedAt: "asc" },
  });

  const monthSeries = getMonthsSeries(windowStart);
  const aggregated = sumBookingsByMonth(monthSeries, bookingHistory);
  const totalBookingsLastYear = aggregated.reduce((sum, entry) => sum + entry.value, 0);
  const averageMonthlyBookings = totalBookingsLastYear / aggregated.length;

  const upcomingDate =
    tour.startTime && tour.startTime > now
      ? tour.startTime
      : new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const upcomingKey = `${upcomingDate.getFullYear()}-${upcomingDate.getMonth() + 1}`;
  const currentBookingsUpcoming =
    aggregated.find((entry) => entry.key === upcomingKey)?.value ?? 0;

  const capacity = tour.capacity ?? null;
  const fillRate =
    capacity && capacity > 0 ? Math.min(currentBookingsUpcoming / capacity, 1) : null;
  const expectedFillRate =
    capacity && capacity > 0 ? Math.min(averageMonthlyBookings / capacity, 1) : averageMonthlyBookings / 100;

  const statusMeta = getStatusMeta(fillRate);
  const daysUntil =
    tour.startTime && tour.startTime > now
      ? Math.max(0, Math.ceil((tour.startTime.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)))
      : null;

  const engagementStats = buildEngagementStats();
  const nextSteps = buildNextSteps(fillRate, expectedFillRate ?? 0);

  const handleFillLabel = (value: number | null) =>
    value === null ? "k. A." : `ca. ${Math.round(value * 100)}%`;

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-10">
      <div className="flex items-center gap-4 text-sm text-slate-600">
        <Link href="/" className="text-slate-500 transition hover:text-slate-900">
          ← Zurück zur Übersicht
        </Link>
      </div>

      <section className="rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-sm">
        <div className="flex flex-col gap-1 border-b border-slate-100 pb-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-600">
              Marketing-Ansicht · Nächste Durchführung
            </span>
            {tour.startTime && (
              <p className="text-sm text-slate-500">{formatDateTime(tour.startTime)}</p>
            )}
          </div>
          <h1 className="text-3xl font-semibold text-slate-900">{tour.title}</h1>
        </div>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Kapazität</p>
            <p className="mt-2 text-lg font-semibold text-slate-900">
              {capacity ?? "k. A."} Plätze ({totalBookingsLastYear} gebucht in 12 Monaten)
            </p>
            <p className="text-sm text-slate-500">
              Aktueller Monat: {currentBookingsUpcoming} Buchungen
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Status</p>
            <p className="mt-2 text-lg font-semibold text-slate-900">{statusMeta.label}</p>
            <p className="text-sm text-slate-500">{statusMeta.description}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Auslastung</p>
            <div className="mt-2">
              <BlurredOccupancyBar utilization={fillRate ?? 0} />
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-sm lg:grid-cols-[2fr,1fr]">
        <div className="space-y-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Buchungen</p>
            <h2 className="text-lg font-semibold text-slate-900">Engagement & Buchungen</h2>
          </div>
          <MiniTrendChart data={aggregated.map(({ label, value }) => ({ label, value }))} />
          <div className="grid gap-4 rounded-2xl bg-slate-50/80 p-4 text-sm text-slate-600 md:grid-cols-3">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Tage bis Termin</p>
              <p className="text-lg font-semibold text-slate-900">
                {daysUntil === null ? "k. A." : daysUntil === 0 ? "Heute" : `${daysUntil} Tage`}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Erwartete Füllung</p>
              <p className="text-lg font-semibold text-slate-900">{handleFillLabel(expectedFillRate)}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Aktuelle Füllung</p>
              <p className="text-lg font-semibold text-slate-900">{handleFillLabel(fillRate)}</p>
            </div>
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
          <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Engagement</p>
          <div className="space-y-3">
            {engagementStats.map((stat) => (
              <div key={stat.title} className="rounded-2xl border border-slate-100 bg-white p-4">
                <p className="text-xs uppercase tracking-[0.25em] text-slate-400">{stat.title}</p>
                <p className="text-lg font-semibold text-slate-900">{stat.value}</p>
                <p className="text-sm text-slate-500">{stat.description}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-500">TODO: Echtzeit-Analytics anbinden.</p>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-sm">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Aktionen</p>
            <h2 className="text-lg font-semibold text-slate-900">Nächste Schritte</h2>
          </div>
          <MarketingCtaButton label="AI-Marketing-Ideen generieren" />
        </div>
        <ul className="mt-4 space-y-3 text-sm text-slate-600">
          {nextSteps.map((step) => (
            <li key={step} className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
              {step}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-slate-500">TODO: Empfehlungen mit echten Performance-Daten abstimmen.</p>
      </section>
    </main>
  );
}

