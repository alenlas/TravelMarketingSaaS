import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPersonaByKey } from "@/data/personas";
import OpenAI from "openai";

const openai = process.env.OPENAI_API_KEY?.length
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const IMAGE_MODEL = process.env.OPENAI_IMAGE_MODEL ?? "dall-e-3";

type RouteParams = {
  params: Promise<{ id: string }>;
};

export async function POST(request: Request, { params }: RouteParams) {
  const { id } = await params;
  let tourId: bigint;

  try {
    tourId = BigInt(id);
  } catch {
    return NextResponse.json({ error: "Ungültige Tour-ID" }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const prompt = body?.prompt;

  if (!prompt || typeof prompt !== "string") {
    return NextResponse.json({ error: "Prompt fehlt" }, { status: 400 });
  }

  const tour = await prisma.tour.findUnique({
    where: { id: tourId },
  });

  if (!tour) {
    return NextResponse.json({ error: "Tour nicht gefunden" }, { status: 404 });
  }

  const persona = tour.personaKey ? getPersonaByKey(tour.personaKey) : null;

  // Fallback image URL (placeholder)
  const fallbackImage =
    "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1200&q=80";

  if (!openai) {
    // Save fallback to database
    await prisma.marketingPackage.upsert({
      where: {
        tourId_channel_languageCode: {
          tourId,
          channel: "social",
          languageCode: "de-DE",
        },
      },
      update: {
        imageUrl: fallbackImage,
      },
      create: {
        tourId,
        channel: "social",
        languageCode: "de-DE",
        headline: null,
        teaser: null,
        longText: null,
        socialCaptions: null,
        imageUrl: fallbackImage,
      },
    });

    return NextResponse.json({ imageUrl: fallbackImage });
  }

  try {
    // Enhance prompt with persona context if available
    const enhancedPrompt = persona
      ? `${prompt} Stil passend für ${persona.name}: ${persona.tone}`
      : prompt;

    const imageResponse = await openai.images.generate({
      model: IMAGE_MODEL === "dall-e-3" ? "dall-e-3" : "dall-e-2",
      prompt: enhancedPrompt,
      size: "1024x1024",
      quality: "standard",
      n: 1,
    });

    const imageUrl = imageResponse.data?.[0]?.url;

    if (!imageUrl) {
      throw new Error("Keine Bild-URL von OpenAI erhalten");
    }

    // TODO: In production, upload image to your storage (Vercel Blob, S3, etc.)
    // For now, we store the OpenAI URL directly
    // In production, you'd do:
    // const uploadedUrl = await uploadToStorage(imageUrl);
    // and save uploadedUrl instead

    await prisma.marketingPackage.upsert({
      where: {
        tourId_channel_languageCode: {
          tourId,
          channel: "social",
          languageCode: "de-DE",
        },
      },
      update: {
        imageUrl,
      },
      create: {
        tourId,
        channel: "social",
        languageCode: "de-DE",
        headline: null,
        teaser: null,
        longText: null,
        socialCaptions: null,
        imageUrl,
      },
    });

    return NextResponse.json({ imageUrl });
  } catch (error) {
    console.error("AI image generation failed", error);
    return NextResponse.json(
      { error: "Bild konnte nicht generiert werden", imageUrl: fallbackImage },
      { status: 500 },
    );
  }
}

