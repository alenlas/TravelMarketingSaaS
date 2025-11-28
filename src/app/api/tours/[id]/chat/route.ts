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

  const body = await request.json().catch(() => null);
  const userMessage = body?.message;

  if (!userMessage || typeof userMessage !== "string" || !userMessage.trim()) {
    return NextResponse.json({ error: "Nachricht fehlt" }, { status: 400 });
  }

  // Load tour and existing messages
  const tour = await prisma.tour.findUnique({
    where: { id: tourId },
    include: {
      marketingPackages: {
        where: { channel: "social", languageCode: "de-DE" },
        orderBy: { updatedAt: "desc" },
        take: 1,
      },
      chatMessages: {
        orderBy: { createdAt: "asc" },
        take: 30,
      },
    },
  });

  if (!tour) {
    return NextResponse.json({ error: "Tour nicht gefunden" }, { status: 404 });
  }

  // Save user message
  await prisma.chatMessage.create({
    data: {
      tourId,
      role: "USER",
      sender: "Dashboard",
      message: userMessage.trim(),
    },
  });

  // Generate AI response
  const persona = tour.personaKey ? getPersonaByKey(tour.personaKey) : null;
  const currentPackage = tour.marketingPackages[0];
  const chatHistory = tour.chatMessages.map((msg) => ({
    role: msg.role.toLowerCase() as "user" | "assistant" | "system",
    content: msg.message,
  }));

  let assistantResponse = "Ich habe deine Nachricht erhalten. Wie kann ich dir bei der Kampagne helfen?";

  if (openai) {
    try {
      const contextPrompt = [
        `Du bist ein Marketing-Coach für Koblenz Tourismus. Du hilfst bei der Verfeinerung von Marketingkampagnen für Touren.`,
        `\nAktuelle Tour: "${tour.title}"`,
        tour.shortDescription ? `Beschreibung: ${tour.shortDescription}` : "",
        persona
          ? `Zielgruppe: ${persona.name} – ${persona.summary}. Tonalität: ${persona.tone}`
          : "",
        currentPackage?.headline
          ? `Aktuelle Headline: ${currentPackage.headline}`
          : "",
        currentPackage?.longText
          ? `Aktueller Text: ${currentPackage.longText.substring(0, 500)}...`
          : "",
        `\nDer Nutzer möchte: ${userMessage.trim()}`,
        `\nAntworte hilfreich, präzise und auf Deutsch. Fokussiere dich auf konkrete Verbesserungsvorschläge für die Marketingkampagne.`,
      ]
        .filter(Boolean)
        .join("\n");

      const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
        {
          role: "system",
          content: contextPrompt,
        },
        ...chatHistory.slice(-10).map((msg) => ({
          role: msg.role,
          content: msg.content,
        })),
        {
          role: "user",
          content: userMessage.trim(),
        },
      ];

      const completion = await openai.chat.completions.create({
        model: TEXT_MODEL,
        temperature: 0.7,
        messages,
      });

      assistantResponse = completion.choices[0]?.message?.content?.trim() ?? assistantResponse;
    } catch (error) {
      console.error("OpenAI chat error:", error);
      assistantResponse =
        "Entschuldigung, ich konnte gerade keine Antwort generieren. Bitte versuche es erneut.";
    }
  }

  // Save assistant response
  await prisma.chatMessage.create({
    data: {
      tourId,
      role: "ASSISTANT",
      sender: "KI-Coach",
      message: assistantResponse,
    },
  });

  // Return all messages
  const allMessages = await prisma.chatMessage.findMany({
    where: { tourId },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({
    messages: allMessages.map((entry) => ({
      id: entry.id.toString(),
      role: entry.role,
      sender: entry.sender,
      message: entry.message,
      createdAt: entry.createdAt.toISOString(),
    })),
  });
}

