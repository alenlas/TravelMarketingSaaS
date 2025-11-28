import type { PersonaConfig } from "@/data/personas";
import { getPersonaByKey } from "@/data/personas";

export type CampaignStatus = {
  level: "red" | "yellow" | "green" | "neutral";
  label: string;
  description: string;
  bannerText: string;
};

export function getCampaignStatus(
  capacity: number | null,
  fillRate: number | null,
): CampaignStatus {
  if (!capacity || fillRate === null) {
    return {
      level: "neutral",
      label: "Status unbekannt",
      description: "Es liegt keine Kapazitätsangabe vor. Bitte manuell entscheiden.",
      bannerText: "Status unbekannt – keine automatische Empfehlung möglich.",
    };
  }

  if (fillRate >= 0.8) {
    return {
      level: "green",
      label: "Gut gebucht – keine Kampagne nötig",
      description: "Tour ist gut gebucht – Kampagne aktuell nicht zwingend notwendig.",
      bannerText: "Tour ist gut gebucht – Kampagne aktuell nicht zwingend notwendig.",
    };
  }

  if (fillRate >= 0.5) {
    return {
      level: "yellow",
      label: "Mittlere Buchung – Kampagne optional",
      description: "Mittlere Auslastung – eine leichte Kampagne kann helfen, die Tour voll zu bekommen.",
      bannerText: "Mittlere Auslastung – eine leichte Kampagne kann helfen, die Tour voll zu bekommen.",
    };
  }

  return {
    level: "red",
    label: "Untergebucht – Kampagne empfohlen",
    description: "Aktuell < 50% ausgelastet – wir empfehlen eine aktive Marketingkampagne.",
    bannerText: "Aktuell < 50% ausgelastet – wir empfehlen eine aktive Marketingkampagne.",
  };
}

export function getPersonaDescription(personaKey: string | null): {
  name: string;
  ageRange: string;
  interests: string;
  channels: string;
} {
  if (!personaKey) {
    return {
      name: "Zielgruppe noch nicht definiert",
      ageRange: "—",
      interests: "—",
      channels: "—",
    };
  }

  const persona = getPersonaByKey(personaKey);

  // Map persona keys to channel preferences
  const channelMap: Record<string, string> = {
    culture_adults: "Newsletter, organische Social Posts, lokale Reiseportale",
    families_rhine: "Social Media (Facebook, Instagram), lokale Familienportale, Newsletter",
    wine_foodies: "Instagram, Newsletter, Food-Blogs, lokale Genussportale",
    young_explorers: "Instagram, TikTok, Meta Ads, organische Posts",
  };

  const ageMap: Record<string, string> = {
    culture_adults: "30–65 Jahre",
    families_rhine: "Eltern 35–50 + Kinder 6–14",
    wine_foodies: "28–55 Jahre",
    young_explorers: "20–35 Jahre",
  };

  return {
    name: persona.name,
    ageRange: ageMap[personaKey] ?? "Variabel",
    interests: persona.summary,
    channels: channelMap[personaKey] ?? "Social Media, Newsletter",
  };
}

export function buildDefaultImagePrompt(
  tourTitle: string,
  persona: PersonaConfig | null,
): string {
  const personaDesc = persona
    ? `${persona.name}, ${persona.summary}`
    : "allgemeine Zielgruppe";
  return `Hochwertiges Werbefoto der Tour "${tourTitle}" in Koblenz, ansprechend für ${personaDesc}, freundliche Farben, für Social-Media-Anzeige, 16:9 Format, professionell, einladend`;
}

