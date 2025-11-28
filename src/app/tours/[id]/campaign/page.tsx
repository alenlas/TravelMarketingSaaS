import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { formatDateTime } from "@/lib/utils";
import { getPersonaByKey } from "@/data/personas";
import { getCampaignStatus, getPersonaDescription, buildDefaultImagePrompt } from "@/lib/campaign-helpers";
import { BlurredOccupancyBar } from "@/components/BlurredOccupancyBar";
import { StatusBadge } from "@/components/StatusBadge";
import { CampaignConceptSection } from "@/components/CampaignConceptSection";
import { CampaignTextSection } from "@/components/CampaignTextSection";
import { CampaignImageSection } from "@/components/CampaignImageSection";
import { ChatPanel } from "@/components/ChatPanel";
import { toMarketingPackageDTO } from "@/lib/marketing";

type PageProps = {
  params: Promise<{ id: string }>;
};

export const revalidate = 0;

function getCurrentMonthBookings(history: { recordedAt: Date; bookedCount: number }[]): number {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  return history
    .filter((entry) => {
      const entryYear = entry.recordedAt.getFullYear();
      const entryMonth = entry.recordedAt.getMonth() + 1;
      return entryYear === currentYear && entryMonth === currentMonth;
    })
    .reduce((sum, entry) => sum + entry.bookedCount, 0);
}

export default async function MarketingCampaignPage({ params }: PageProps) {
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
    include: {
      bookingHistory: {
        where: { recordedAt: { gte: windowStart } },
        orderBy: { recordedAt: "asc" },
      },
      marketingPackages: {
        where: { channel: "social", languageCode: "de-DE" },
        orderBy: { updatedAt: "desc" },
        take: 1,
      },
      chatMessages: {
        orderBy: { createdAt: "asc" },
        take: 50,
      },
    },
  });

  if (!tour) {
    notFound();
  }

  const capacity = tour.capacity;
  const bookingsCurrentPeriod = getCurrentMonthBookings(tour.bookingHistory);
  const fillRate = capacity && capacity > 0 ? bookingsCurrentPeriod / capacity : null;

  const campaignStatus = getCampaignStatus(capacity, fillRate);
  const persona = tour.personaKey ? getPersonaByKey(tour.personaKey) : null;
  const personaDesc = getPersonaDescription(tour.personaKey);
  const currentPackage = tour.marketingPackages[0]
    ? toMarketingPackageDTO(tour.marketingPackages[0])
    : null;

  const defaultImagePrompt = buildDefaultImagePrompt(tour.title, persona);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-10">
      <div className="flex items-center gap-4 text-sm text-slate-600">
        <Link href="/" className="text-slate-500 transition hover:text-slate-900">
          ← Zurück zur Übersicht
        </Link>
        <span>·</span>
        <Link
          href={`/tours/${tour.id.toString()}`}
          className="text-slate-500 transition hover:text-slate-900"
        >
          Tour-Details
        </Link>
      </div>

      <div className="flex flex-col gap-2 border-b border-slate-100 pb-6">
        <p className="text-xs uppercase tracking-[0.35em] text-slate-400">Marketing-Kampagne</p>
        <h1 className="text-3xl font-semibold text-slate-900">{tour.title}</h1>
        {tour.startTime && (
          <p className="text-sm text-slate-500">{formatDateTime(tour.startTime)}</p>
        )}
        {tour.shortDescription && (
          <p className="mt-2 text-base text-slate-600">{tour.shortDescription}</p>
        )}
      </div>

      <section className="rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-sm lg:p-8">
        <div className="mb-4 flex items-center gap-3">
          <StatusBadge
            status={
              campaignStatus.level === "red"
                ? "ROT"
                : campaignStatus.level === "yellow"
                  ? "GELB"
                  : campaignStatus.level === "green"
                    ? "GRUEN"
                    : "GELB"
            }
          />
          <h2 className="text-xl font-semibold text-slate-900">Kampagnen-Bedarf</h2>
        </div>

        <p className="mb-6 text-base text-slate-700">{campaignStatus.bannerText}</p>

        <div className="grid gap-4 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 md:grid-cols-3">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Buchungen</p>
            <p className="text-lg font-semibold text-slate-900">
              {bookingsCurrentPeriod} {capacity ? `von ${capacity}` : ""}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Kapazität</p>
            <p className="text-lg font-semibold text-slate-900">
              {capacity ? `${capacity} Plätze` : "k. A."}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Auslastung</p>
            {fillRate !== null ? (
              <div className="mt-1">
                <BlurredOccupancyBar utilization={fillRate} />
                <p className="mt-1 text-sm text-slate-600">
                  ca. {Math.round(fillRate * 100)}%
                </p>
              </div>
            ) : (
              <p className="text-lg font-semibold text-slate-500">k. A.</p>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-sm lg:p-8">
        <h2 className="mb-4 text-xl font-semibold text-slate-900">Zielgruppe für diese Tour</h2>
        {persona ? (
          <div className="space-y-3">
            <div>
              <p className="text-sm font-medium text-slate-500">Zielgruppe</p>
              <p className="text-base text-slate-900">{personaDesc.name}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Typische Altersgruppe</p>
              <p className="text-base text-slate-900">{personaDesc.ageRange}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Interessen</p>
              <p className="text-base text-slate-900">{personaDesc.interests}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Bevorzugte Kanäle</p>
              <p className="text-base text-slate-900">{personaDesc.channels}</p>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
            <p className="text-base text-slate-600">
              Zielgruppe noch nicht definiert. {/* TODO: Add persona assignment UI */}
            </p>
          </div>
        )}
      </section>

      <CampaignConceptSection
        tourId={tour.id.toString()}
        tourTitle={tour.title}
        persona={persona}
        fillRate={fillRate}
        existingConcept={currentPackage?.headline ?? currentPackage?.teaser ?? null}
      />

      <CampaignTextSection
        tourId={tour.id.toString()}
        tourTitle={tour.title}
        persona={persona}
        existingText={currentPackage?.longText ?? null}
        existingCaptions={currentPackage?.socialCaptions ?? []}
      />

      <CampaignImageSection
        tourId={tour.id.toString()}
        tourTitle={tour.title}
        persona={persona}
        existingImageUrl={currentPackage?.imageUrl ?? null}
        defaultPrompt={defaultImagePrompt}
      />

      <section className="rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-sm lg:p-8">
        <h2 className="mb-6 text-xl font-semibold text-slate-900">MARKETING-PAKET</h2>
        <p className="mb-4 text-sm font-medium uppercase tracking-wide text-slate-500">
          Aktuelle Inhalte
        </p>

        {currentPackage ? (
          <div className="mb-6 space-y-4 rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
            {currentPackage.headline && (
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Headline
                </p>
                <p className="mt-1 text-base font-semibold text-slate-900">
                  {currentPackage.headline}
                </p>
              </div>
            )}
            {currentPackage.teaser && (
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Teaser</p>
                <p className="mt-1 text-base text-slate-700">{currentPackage.teaser}</p>
              </div>
            )}
            {currentPackage.longText && (
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Langtext
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                  {currentPackage.longText}
                </p>
              </div>
            )}
            {currentPackage.socialCaptions && currentPackage.socialCaptions.length > 0 && (
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Social Captions
                </p>
                <ul className="mt-1 list-inside list-disc space-y-1 text-sm text-slate-700">
                  {currentPackage.socialCaptions.map((caption, idx) => (
                    <li key={idx}>{caption}</li>
                  ))}
                </ul>
              </div>
            )}
            {currentPackage.imageUrl && (
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Bild</p>
                <div className="relative mt-2 aspect-video w-full overflow-hidden rounded-xl border border-slate-200">
                  <Image
                    src={currentPackage.imageUrl}
                    alt="Kampagnenbild"
                    fill
                    sizes="(max-width: 1024px) 100vw, 800px"
                    className="object-cover"
                  />
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="mb-6 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 text-center">
            <p className="text-sm text-slate-600">
              Noch keine Marketing-Inhalte generiert. Nutze die obigen Abschnitte, um Konzept,
              Text und Bild zu erstellen.
            </p>
          </div>
        )}

        <ChatPanel
          tourId={tour.id.toString()}
          initialMessages={tour.chatMessages.map((msg) => ({
            id: msg.id.toString(),
            role: msg.role,
            sender: msg.sender,
            message: msg.message,
            createdAt: msg.createdAt.toISOString(),
          }))}
        />
      </section>
    </main>
  );
}

