import { NextResponse } from "next/server";
import type { MarketingChannel, MarketingLanguage } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getPersonaByKey } from "@/data/personas";
import { generateRefinedMarketingPackage } from "@/lib/ai";
import { marketingChatSchema } from "@/lib/validation";
import { toChatMessageDTO, toMarketingPackageDTO } from "@/lib/marketing";

type RouteContext = {
  params: { slug: string };
};

export async function POST(request: Request, { params }: RouteContext) {
  try {
    const body = await request.json();
    const parsed = marketingChatSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Ungültige Eingaben", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const { message, channel, language } = parsed.data;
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

    const result = await generateRefinedMarketingPackage({
      tour,
      persona,
      channel: channel as MarketingChannel,
      language: language as MarketingLanguage,
      existingPackage: existingPackage ? toMarketingPackageDTO(existingPackage) : undefined,
      chatHistory: tour.chatMessages.map(toChatMessageDTO),
      userRequest: message,
    });

    const savedPackage = await prisma.marketingPackage.upsert({
      where: {
        tourId_channel_language: {
          tourId: tour.id,
          channel: channel as MarketingChannel,
          language: language as MarketingLanguage,
        },
      },
      update: {
        headline: result.content.headline,
        teaser: result.content.teaser,
        longText: result.content.longText,
        socialCaptions: result.content.socialCaptions,
      },
      create: {
        tourId: tour.id,
        channel: channel as MarketingChannel,
        language: language as MarketingLanguage,
        headline: result.content.headline,
        teaser: result.content.teaser,
        longText: result.content.longText,
        socialCaptions: result.content.socialCaptions,
      },
    });

    const userMessage = await prisma.chatMessage.create({
      data: {
        tourId: tour.id,
        role: "USER",
        content: message,
      },
    });

    const assistantMessage = await prisma.chatMessage.create({
      data: {
        tourId: tour.id,
        role: "ASSISTANT",
        content: result.answer ?? "Hier ist die aktualisierte Version.",
      },
    });

    const updatedChat = [...tour.chatMessages, userMessage, assistantMessage]
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      .map(toChatMessageDTO);

    return NextResponse.json({
      package: toMarketingPackageDTO(savedPackage),
      chatMessages: updatedChat,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Chat konnte nicht aktualisiert werden." },
      { status: 500 },
    );
  }
}

