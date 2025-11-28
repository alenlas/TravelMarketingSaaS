import { NextResponse } from "next/server";
import type { MarketingChannel, MarketingLanguage } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getPersonaByKey } from "@/data/personas";
import { generateMarketingImage, generateMarketingText } from "@/lib/ai";
import { marketingGenerateSchema } from "@/lib/validation";
import { toChatMessageDTO, toMarketingPackageDTO } from "@/lib/marketing";

type RouteContext = {
  params: { slug: string };
};

export async function POST(request: Request, { params }: RouteContext) {
  try {
    const body = await request.json();
    const parsed = marketingGenerateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Ungültige Eingaben", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const { channel, language, generateImage } = parsed.data;
    const tour = await prisma.tour.findUnique({
      where: { slug: params.slug },
      include: {
        marketingPackages: true,
        chatMessages: { orderBy: { createdAt: "asc" } },
      },
    });

    if (!tour) {
      return NextResponse.json({ error: "Tour nicht gefunden." }, { status: 404 });
    }

    const persona = getPersonaByKey(tour.personaKey);
    const existingPackage = tour.marketingPackages.find(
      (pkg) => pkg.channel === channel && pkg.language === language,
    );

    const content = await generateMarketingText({
      tour,
      persona,
      channel: channel as MarketingChannel,
      language: language as MarketingLanguage,
      existingPackage: existingPackage ? toMarketingPackageDTO(existingPackage) : undefined,
      chatHistory: tour.chatMessages.map(toChatMessageDTO),
    });

    const shouldRefreshImage = Boolean(generateImage || !existingPackage?.imageUrl);
    const imageUrl = shouldRefreshImage
      ? await generateMarketingImage({
          tour,
          persona,
          channel: channel as MarketingChannel,
          language: language as MarketingLanguage,
          existingPackage: existingPackage ? toMarketingPackageDTO(existingPackage) : undefined,
        })
      : existingPackage?.imageUrl ?? undefined;

    const savedPackage = await prisma.marketingPackage.upsert({
      where: {
        tourId_channel_language: {
          tourId: tour.id,
          channel: channel as MarketingChannel,
          language: language as MarketingLanguage,
        },
      },
      update: {
        headline: content.headline,
        teaser: content.teaser,
        longText: content.longText,
        socialCaptions: content.socialCaptions,
        imageUrl,
      },
      create: {
        tourId: tour.id,
        channel: channel as MarketingChannel,
        language: language as MarketingLanguage,
        headline: content.headline,
        teaser: content.teaser,
        longText: content.longText,
        socialCaptions: content.socialCaptions,
        imageUrl,
      },
    });

    return NextResponse.json({ package: toMarketingPackageDTO(savedPackage) });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Marketing-Paket konnte nicht erzeugt werden." },
      { status: 500 },
    );
  }
}

