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
  });

  if (!tour) {
    return NextResponse.json({ error: "Tour nicht gefunden" }, { status: 404 });
  }

  const persona = tour.personaKey ? getPersonaByKey(tour.personaKey) : null;
  const capacity = tour.capacity ?? null;

  // Simple fallback concept if AI is not available
  const fallbackConcept = `Kampagne für "${tour.title}" in Koblenz. ${
    persona ? `Zielgruppe: ${persona.name}. ` : ""
  }Fokus auf Social Media und Newsletter.`;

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
        headline: fallbackConcept,
        teaser: fallbackConcept,
      },
      create: {
        tourId,
        channel: "social",
        languageCode: "de-DE",
        headline: fallbackConcept,
        teaser: fallbackConcept,
        longText: null,
        socialCaptions: null,
      },
    });

    return NextResponse.json({ concept: fallbackConcept });
  }

  try {
    const prompt = [
      `Erstelle eine kurze, prägnante Kampagnenidee für die Tour "${tour.title}" in Koblenz.`,
      tour.shortDescription ? `Beschreibung: ${tour.shortDescription}` : "",
      persona
        ? `Zielgruppe: ${persona.name} – ${persona.summary}. Tonalität: ${persona.tone}`
        : "",
      capacity ? `Kapazität: ${capacity} Plätze` : "",
      "Gib eine kurze Kampagnenidee (2-3 Sätze) zurück, die den Fokus, den primären Kanal (z.B. Meta Ads + organische Posts) und einen klaren Call-to-Action enthält.",
      "Antworte nur mit der Kampagnenidee, ohne zusätzliche Erklärungen.",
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
            "Du bist ein Marketing-Experte für Koblenz Tourismus. Erstelle prägnante, umsetzbare Kampagnenideen.",
        },
        { role: "user", content: prompt },
      ],
    });

    const concept =
      completion.choices[0]?.message?.content?.trim() ?? fallbackConcept;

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
        headline: concept,
        teaser: concept,
      },
      create: {
        tourId,
        channel: "social",
        languageCode: "de-DE",
        headline: concept,
        teaser: concept,
        longText: null,
        socialCaptions: null,
      },
    });

    return NextResponse.json({ concept });
  } catch (error) {
    console.error("AI concept generation failed", error);
    return NextResponse.json(
      { error: "Konzept konnte nicht generiert werden", concept: fallbackConcept },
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
  const concept = body?.concept;

  if (!concept || typeof concept !== "string") {
    return NextResponse.json({ error: "Konzept fehlt" }, { status: 400 });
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
      headline: concept,
      teaser: concept,
    },
    create: {
      tourId,
      channel: "social",
      languageCode: "de-DE",
      headline: concept,
      teaser: concept,
      longText: null,
      socialCaptions: null,
    },
  });

  return NextResponse.json({ success: true });
}

