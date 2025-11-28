import OpenAI from "openai";
import { formatDateTime } from "@/lib/utils";
import type { MarketingGenerationContext } from "@/lib/marketing";

const TEXT_MODEL = process.env.OPENAI_MODEL ?? "gpt-4o-mini";
const IMAGE_MODEL = process.env.OPENAI_IMAGE_MODEL ?? "gpt-image-1";

const openai =
  process.env.OPENAI_API_KEY?.length ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

type GeneratedMarketingContent = {
  headline: string;
  teaser: string;
  longText: string;
  socialCaptions: string[];
};

const CHANNEL_LABEL: Record<string, string> = {
  SOCIAL_MEDIA: "Social-Media-Posts",
  NEWSLETTER: "Newsletter",
  WEBSITE: "Website/Blog",
};

export async function generateMarketingText(
  context: MarketingGenerationContext,
): Promise<GeneratedMarketingContent> {
  if (!openai) {
    return buildFallbackContent(context);
  }

  const payload = buildPrompt(context);

  try {
    const completion = await openai.chat.completions.create({
      model: TEXT_MODEL,
      temperature: 0.8,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "Du bist ein deutscher Marketing-Kopilot für Koblenz Tourismus. Liefere strukturierte Ergebnisse als JSON.",
        },
        { role: "user", content: payload },
      ],
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      return buildFallbackContent(context);
    }

    const parsed = JSON.parse(content) as GeneratedMarketingContent;
    return parsed;
  } catch (error) {
    console.error("AI text generation failed, using fallback", error);
    return buildFallbackContent(context);
  }
}

export async function generateMarketingImage(
  context: MarketingGenerationContext,
): Promise<string> {
  const prompt = `Marketingvisual für "${context.tour.title}" in Koblenz, Zielgruppe: ${context.persona.name}. Stil: ${context.persona.tone}. Fokus auf ${context.channel.toLowerCase()}.`;

  if (!openai) {
    return getFallbackImage(context.tour.slug);
  }

  try {
    const image = await openai.images.generate({
      model: IMAGE_MODEL,
      prompt,
      size: "1024x1024",
    });
    const url = image.data?.[0]?.url;
    return url ?? getFallbackImage(context.tour.slug);
  } catch (error) {
    console.error("AI image generation failed, using fallback", error);
    return getFallbackImage(context.tour.slug);
  }
}

export async function generateRefinedMarketingPackage(
  context: MarketingGenerationContext & { userRequest: string },
) {
  const baseContent = context.existingPackage ?? buildFallbackContent(context);
  const fallback = {
    ...baseContent,
    teaser: `${baseContent.teaser} (aktualisiert)`,
  };

  if (!openai) {
    return { answer: "Ich habe die Texte basierend auf deinem Wunsch angepasst.", content: fallback };
  }

  const historySnippet = context.chatHistory
    ?.map((message) => `${message.role}: ${message.content}`)
    .join("\n");

  const prompt = [
    `Tour: ${context.tour.title}`,
    `Datum/Zeit: ${formatDateTime(context.tour.startTime).replace(".", "")}`,
    `Persona: ${context.persona.name} – ${context.persona.summary}`,
    `Aktuelle Texte: ${JSON.stringify(baseContent)}`,
    `Bisherige Wünsche: ${historySnippet ?? "keine"}`,
    `Neuer Wunsch: ${context.userRequest}`,
    "Passe alle Textbausteine konsistent an und bleibe in der Tonalität der Persona.",
  ].join("\n");

  try {
    const completion = await openai.chat.completions.create({
      model: TEXT_MODEL,
      temperature: 0.8,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "Überarbeite Marketingtexte für Koblenz Tourismus. Antworte mit JSON {headline, teaser, longText, socialCaptions: string[], answer}.",
        },
        { role: "user", content: prompt },
      ],
    });
    const content = completion.choices[0]?.message?.content;
    if (!content) {
      return { answer: "Hier ist die aktualisierte Version.", content: fallback };
    }
    const parsed = JSON.parse(content) as GeneratedMarketingContent & { answer?: string };
    return {
      answer: parsed.answer ?? "Hier ist die aktualisierte Version.",
      content: parsed,
    };
  } catch (error) {
    console.error("AI refinement failed, using fallback", error);
    return { answer: "Ich konnte die Texte nicht neu generieren, nutze bitte die letzte Version.", content: fallback };
  }
}

function buildPrompt(context: MarketingGenerationContext) {
  const dateLabel = formatDateTime(context.tour.startTime);
  const channelLabel = CHANNEL_LABEL[context.channel] ?? context.channel;

  return [
    `Erstelle ein Marketingpaket (${channelLabel}) für folgende Tour:`,
    `Titel: ${context.tour.title}`,
    `Termin: ${dateLabel}`,
    `Kurzbeschreibung: ${context.tour.shortDescription}`,
    `Langbeschreibung: ${context.tour.longDescription}`,
    `Persona: ${context.persona.name} – ${context.persona.summary}`,
    `Tonalität: ${context.persona.tone}`,
    `Zusatzrichtlinien: ${context.persona.aiContext}`,
    `Sprache: ${context.language === "DE" ? "Deutsch" : "Englisch"}`,
    context.existingPackage
      ? `Beziehe dich auf bestehende Inhalte und verbessere sie behutsam: ${JSON.stringify(context.existingPackage)}`
      : "Dies ist die erste Version.",
    context.chatHistory?.length
      ? `Vorherige Hinweise aus dem Chat: ${context.chatHistory
          .map((message) => `${message.role}: ${message.content}`)
          .join(" | ")}`
      : "Keine zusätzlichen Hinweise.",
    "Gib das Ergebnis als JSON mit headline, teaser, longText, socialCaptions (2-3 kurze Vorschläge) zurück.",
  ].join("\n");
}

function buildFallbackContent(
  context: MarketingGenerationContext,
): GeneratedMarketingContent {
  const ratio = Math.round(
    Math.min((context.tour.bookedCount / Math.max(context.tour.capacity, 1)) * 100, 90),
  );
  return {
    headline: `${context.tour.title} in Koblenz entdecken`,
    teaser: `Noch wenige Plätze für ${context.tour.title} am ${formatDateTime(
      context.tour.startTime,
    )}.`,
    longText: `Erlebe mit uns ${context.tour.title} und tauche in die Geschichten von Koblenz ein. ${
      context.tour.shortDescription
    } Wir haben aktuell etwa ${ratio}% der Plätze vergeben – jetzt schnell handeln und Sichtbarkeit erhöhen.`,
    socialCaptions: [
      `${context.tour.title}: sichere dir deinen Spot und entdecke Koblenz neu.`,
      `Noch Kapazitäten frei – perfekt für ${context.persona.name.toLowerCase()}.`,
    ],
  };
}

const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1497534446932-c925b458314e?auto=format&fit=crop&w=1200&q=80",
];

function getFallbackImage(slug: string) {
  const index =
    slug
      .split("")
      .map((char) => char.charCodeAt(0))
      .reduce((acc, code) => acc + code, 0) % FALLBACK_IMAGES.length;
  return FALLBACK_IMAGES[index];
}

