import { NextResponse } from "next/server";
import type { MarketingChannel, MarketingLanguage } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getPersonaByKey } from "@/data/personas";
import { generateMarketingImage } from "@/lib/ai";
import { marketingImageSchema } from "@/lib/validation";
import { toMarketingPackageDTO } from "@/lib/marketing";

type RouteContext = {
  params: { slug: string };
};

export async function POST(request: Request, { params }: RouteContext) {
  try {
    const body = await request.json();
    const parsed = marketingImageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Ungültige Eingaben", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const { channel, language } = parsed.data;
    const tour = await prisma.tour.findUnique({
      where: { slug: params.slug },
      include: {
        marketingPackages: true,
      },
    });

    if (!tour) {
      return NextResponse.json({ error: "Tour nicht gefunden." }, { status: 404 });
    }

    const existingPackage = tour.marketingPackages.find(
      (pkg) => pkg.channel === channel && pkg.language === language,
    );

    if (!existingPackage) {
      return NextResponse.json(
        { error: "Bitte zuerst ein Marketing-Paket erstellen." },
        { status: 400 },
      );
    }

    const persona = getPersonaByKey(tour.personaKey);

    const imageUrl = await generateMarketingImage({
      tour,
      persona,
      channel: channel as MarketingChannel,
      language: language as MarketingLanguage,
      existingPackage: toMarketingPackageDTO(existingPackage),
    });

    const updated = await prisma.marketingPackage.update({
      where: { id: existingPackage.id },
      data: { imageUrl },
    });

    return NextResponse.json({ package: toMarketingPackageDTO(updated) });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Bild konnte nicht aktualisiert werden." },
      { status: 500 },
    );
  }
}

