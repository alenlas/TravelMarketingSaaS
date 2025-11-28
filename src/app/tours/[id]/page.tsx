import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDateTime } from "@/lib/utils";
import { getOccupancyInfo } from "@/lib/occupancy";
import { BlurredOccupancyBar } from "@/components/BlurredOccupancyBar";
import { BookingPerformanceCard } from "@/components/BookingPerformanceCard";
import { MarketingContentPanel } from "@/components/MarketingContentPanel";
import { PersonaCard } from "@/components/PersonaCard";
import { ChatPanel } from "@/components/ChatPanel";
import { RecommendationsPanel } from "@/components/RecommendationsPanel";
import { buildRecommendations } from "@/lib/recommendations";
import { toMarketingPackageDTO } from "@/lib/marketing";

type PageProps = {
  params: Promise<{ id: string }>;
};

function getDaysUntil(startTime?: Date | null) {
  if (!startTime) return null;
  const diffMs = startTime.getTime() - Date.now();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

function getExpectedFill(daysUntil: number | null) {
  if (daysUntil === null) return 0.5;
  if (daysUntil > 21) return 0.2;
  if (daysUntil > 14) return 0.35;
  if (daysUntil > 7) return 0.5;
  if (daysUntil > 3) return 0.65;
  if (daysUntil > 1) return 0.75;
  return 0.85;
}

export const revalidate = 0;

export default async function TourDetailPage({ params }: PageProps) {
  const { id } = await params;

  let numericId: bigint;
  try {
    numericId = BigInt(id);
  } catch {
    notFound();
  }

  const tour = await prisma.tour.findUnique({
    where: { id: numericId },
    include: {
      marketingPackages: { orderBy: { updatedAt: "desc" } },
      chatMessages: { orderBy: { createdAt: "asc" } },
      bookingHistory: { orderBy: { recordedAt: "asc" } },
    },
  });

  if (!tour) {
    notFound();
  }

  const capacity = tour.capacity ?? 1;
  const bookedCount = tour.bookedCount ?? 0;
  const occupancy = getOccupancyInfo(capacity, bookedCount);
  const daysUntil = getDaysUntil(tour.startTime);
  const expectedFill = getExpectedFill(daysUntil);

  const bookingData = tour.bookingHistory.map((entry) => ({
    date: new Intl.DateTimeFormat("de-DE", { day: "2-digit", month: "2-digit" }).format(
      entry.recordedAt,
    ),
    bookedCount: entry.bookedCount,
  }));

  const marketingPackages = tour.marketingPackages.map(toMarketingPackageDTO);
  const chatMessages = tour.chatMessages.map((message) => ({
    id: message.id.toString(),
    role: message.role,
    sender: message.sender,
    message: message.message,
    createdAt: message.createdAt.toISOString(),
  }));

  const summaryText = `Diese Tour ist aktuell bei ca. ${Math.round(
    occupancy.ratio * 100,
  )}% Kapazität und ${
    daysUntil !== null ? `${daysUntil} Tag${daysUntil === 1 ? "" : "e"} vor dem Termin` : "ohne Termin"
  } ${
    occupancy.ratio < expectedFill ? "unter" : "auf"
  } dem erwarteten Niveau.`;

  const recommendations = buildRecommendations(occupancy, daysUntil ?? 0);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-10">
      <div className="flex items-center gap-4 text-sm text-slate-600">
        <Link href="/" className="text-slate-500 transition hover:text-slate-900">
          ← Zurück zur Übersicht
        </Link>
      </div>

      <div className="flex flex-col gap-2 border-b border-slate-100 pb-6">
        <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Tour</p>
        <h1 className="text-3xl font-semibold text-slate-900">{tour.title}</h1>
        {tour.startTime && (
          <p className="text-sm text-slate-500">{formatDateTime(tour.startTime)}</p>
        )}
        <div className="mt-3 grid gap-4 rounded-3xl bg-white/80 p-4 text-sm text-slate-600 md:grid-cols-4">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Kapazität</p>
            <p className="text-lg font-semibold text-slate-900">
              {capacity} Plätze ({bookedCount} gebucht)
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Status</p>
            <p className="text-lg font-semibold text-slate-900">{occupancy.statusLabel}</p>
            <p className="text-xs text-slate-500">{occupancy.statusDescription}</p>
          </div>
          <div className="md:col-span-2">
            <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Auslastung</p>
            <BlurredOccupancyBar utilization={occupancy.ratio} />
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[2fr,1fr]">
        <div className="space-y-8">
          <BookingPerformanceCard
            data={bookingData}
            daysUntil={daysUntil}
            summary={summaryText}
            expectedPercent={Math.round(expectedFill * 100)}
            actualPercent={Math.round(occupancy.ratio * 100)}
          />

          <MarketingContentPanel packages={marketingPackages} />

          <RecommendationsPanel recommendations={recommendations} />
        </div>

        <div className="space-y-6">
          <PersonaCard personaKey={tour.personaKey} />

          <ChatPanel tourId={tour.id.toString()} initialMessages={chatMessages} />
        </div>
      </div>
    </main>
  );
}

