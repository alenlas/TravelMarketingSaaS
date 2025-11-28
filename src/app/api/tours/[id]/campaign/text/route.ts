import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPersonaByKey } from "@/data/personas";
import OpenAI from "openai";

const openai = process.env.OPENAI_API_KEY?.length
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const TEXT_MODEL = process.env.OPENAI_MODEL ?? "gpt-4o-mini";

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

  const tour = await prisma.tour.findUnique({
    where: { id: tourId },
    include: {
      marketingPackages: {
        where: { channel: "social", languageCode: "de-DE" },
        take: 1,
      },
    },
  });

  if (!tour) {
    return NextResponse.json({ error: "Tour nicht gefunden" }, { status: 404 });
  }

  const persona = tour.personaKey ? getPersonaByKey(tour.personaKey) : null;
  const existingPackage = tour.marketingPackages[0];
  const existingConcept = existingPackage?.headline ?? existingPackage?.teaser ?? null;

  const fallbackText = `Entdecke "${tour.title}" in Koblenz! ${
    tour.shortDescription ?? ""
  } Jetzt buchen und unvergessliche Momente erleben.`;

  if (!openai) {
    await prisma.marketingPackage.upsert({
      where: {
        tourId_channel_languageCode: {
          tourId,
          channel: "social",
          languageCode: "de-DE",
        },
      },
      update: {
        longText: fallbackText,
        socialCaptions: JSON.stringify([fallbackText]),
      },
      create: {
        tourId,
        channel: "social",
        languageCode: "de-DE",
        headline: existingConcept ?? tour.title,
        teaser: existingConcept ?? tour.shortDescription ?? null,
        longText: fallbackText,
        socialCaptions: JSON.stringify([fallbackText]),
      },
    });

    return NextResponse.json({ text: fallbackText, captions: [fallbackText] });
  }

  try {
    const prompt = [
      `Erstelle einen Social-Media-Post (max. 800 Zeichen) für die Tour "${tour.title}" in Koblenz.`,
      tour.shortDescription ? `Beschreibung: ${tour.shortDescription}` : "",
      persona
        ? `Zielgruppe: ${persona.name} – ${persona.summary}. Tonalität: ${persona.tone}`
        : "",
      existingConcept ? `Kampagnenkonzept: ${existingConcept}` : "",
      "Der Text soll ansprechend, emotional und handlungsorientiert sein. Verwende Emojis sparsam. Füge einen klaren Call-to-Action hinzu.",
      "Antworte nur mit dem Post-Text, ohne zusätzliche Erklärungen.",
    ]
      .filter(Boolean)
      .join("\n");

    const completion = await openai.chat.completions.create({
      model: TEXT_MODEL,
      temperature: 0.8,
      messages: [
        {
          role: "system",
          content:
            "Du bist ein Social-Media-Experte für Koblenz Tourismus. Erstelle ansprechende, handlungsorientierte Posts.",
        },
        { role: "user", content: prompt },
      ],
    });

    const generatedText =
      completion.choices[0]?.message?.content?.trim() ?? fallbackText;

    // Also generate a shorter alternative caption
    const altPrompt = `Erstelle eine kurze Alternative (max. 200 Zeichen) für den gleichen Post: ${generatedText}`;
    const altCompletion = await openai.chat.completions.create({
      model: TEXT_MODEL,
      temperature: 0.8,
      messages: [
        {
          role: "system",
          content: "Erstelle eine kurze, prägnante Social-Media-Alternative.",
        },
        { role: "user", content: altPrompt },
      ],
    });

    const altCaption =
      altCompletion.choices[0]?.message?.content?.trim() ?? generatedText.slice(0, 200);
    const captions = [generatedText, altCaption];

    // Save to database
    await prisma.marketingPackage.upsert({
      where: {
        tourId_channel_languageCode: {
          tourId,
          channel: "social",
          languageCode: "de-DE",
        },
      },
      update: {
        longText: generatedText,
        socialCaptions: JSON.stringify(captions),
      },
      create: {
        tourId,
        channel: "social",
        languageCode: "de-DE",
        headline: existingConcept ?? tour.title,
        teaser: existingConcept ?? tour.shortDescription ?? null,
        longText: generatedText,
        socialCaptions: JSON.stringify(captions),
      },
    });

    return NextResponse.json({ text: generatedText, captions });
  } catch (error) {
    console.error("AI text generation failed", error);
    return NextResponse.json(
      { error: "Text konnte nicht generiert werden", text: fallbackText, captions: [fallbackText] },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  const { id } = await params;
  let tourId: bigint;

  try {
    tourId = BigInt(id);
  } catch {
    return NextResponse.json({ error: "Ungültige Tour-ID" }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const text = body?.text;

  if (!text || typeof text !== "string") {
    return NextResponse.json({ error: "Text fehlt" }, { status: 400 });
  }

  const existing = await prisma.marketingPackage.findUnique({
    where: {
      tourId_channel_languageCode: {
        tourId,
        channel: "social",
        languageCode: "de-DE",
      },
    },
  });

  let captions: string[] = [];
  if (existing?.socialCaptions) {
    try {
      const parsed = JSON.parse(existing.socialCaptions as string);
      if (Array.isArray(parsed)) {
        captions = parsed;
      }
    } catch {
      // ignore
    }
  }
  if (captions.length === 0) {
    captions = [text];
  } else {
    captions[0] = text;
  }

  await prisma.marketingPackage.upsert({
    where: {
      tourId_channel_languageCode: {
        tourId,
        channel: "social",
        languageCode: "de-DE",
      },
    },
    update: {
      longText: text,
      socialCaptions: JSON.stringify(captions),
    },
    create: {
      tourId,
      channel: "social",
      languageCode: "de-DE",
      headline: null,
      teaser: null,
      longText: text,
      socialCaptions: JSON.stringify(captions),
    },
  });

  return NextResponse.json({ success: true });
}

