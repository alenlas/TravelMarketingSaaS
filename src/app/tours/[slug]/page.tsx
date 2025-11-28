import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatDateTime } from "@/lib/utils";
import { getOccupancyInfo } from "@/lib/occupancy";
import { StatusBadge } from "@/components/StatusBadge";
import { OccupancyBar } from "@/components/OccupancyBar";
import { getPersonaByKey } from "@/data/personas";
import { MarketingWorkspace } from "@/components/MarketingWorkspace";
import { toChatMessageDTO, toMarketingPackageDTO } from "@/lib/marketing";

type Props = {
  params: { slug: string };
};

export const revalidate = 0;

export default async function TourDetailPage({ params }: Props) {
  const tour = await prisma.tour.findUnique({
    where: { slug: params.slug },
    include: {
      marketingPackages: {
        orderBy: { updatedAt: "desc" },
      },
      chatMessages: {
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!tour) {
    notFound();
  }

  const persona = getPersonaByKey(tour.personaKey);
  const occupancy = getOccupancyInfo(tour.capacity, tour.bookedCount);

  const marketingPackages = tour.marketingPackages.map(toMarketingPackageDTO);
  const chatMessages = tour.chatMessages.map(toChatMessageDTO);

  const defaultPackage = marketingPackages[0];

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-10">
      <div className="flex items-center gap-4 text-sm text-slate-600">
        <Link href="/" className="text-slate-500 transition hover:text-slate-900">
          ← Zurück zur Übersicht
        </Link>
        <span>·</span>
        <span>{persona.name}</span>
      </div>

      <section className="rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-sm lg:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Tour</p>
            <h1 className="mt-1 text-3xl font-semibold text-slate-900">{tour.title}</h1>
            <p className="mt-1 text-sm text-slate-500">{formatDateTime(tour.startTime)}</p>
            {tour.meetingPoint && (
              <p className="text-sm text-slate-500">Treffpunkt: {tour.meetingPoint}</p>
            )}
          </div>
          <StatusBadge status={occupancy.status} />
        </div>

        <p className="mt-4 text-base text-slate-700">{tour.longDescription}</p>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
            <p className="text-xs uppercase tracking-[0.4em] text-slate-400">Persona</p>
            <h3 className="mt-1 text-lg font-semibold text-slate-900">{persona.name}</h3>
            <p className="text-sm text-slate-600">{persona.summary}</p>
            <p className="mt-2 text-xs text-slate-500">Tonfall: {persona.tone}</p>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
            <p className="text-xs uppercase tracking-[0.4em] text-slate-400">Auslastung</p>
            <OccupancyBar
              bucket={occupancy.bucket}
              label={occupancy.bucketLabel}
              coarsePercent={occupancy.coarsePercent}
            />
            <p className="mt-2 text-sm text-slate-600">{occupancy.statusLabel}</p>
          </div>
        </div>
      </section>

      <MarketingWorkspace
        tourSlug={tour.slug}
        personaName={persona.name}
        personaSummary={persona.summary}
        initialPackages={marketingPackages}
        initialChatMessages={chatMessages}
        defaultChannel={defaultPackage?.channel}
        defaultLanguage={defaultPackage?.language}
      />
    </main>
  );
}

