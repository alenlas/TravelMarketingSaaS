import type { ChatMessage, MarketingPackage, Tour } from "@prisma/client";
import type { PersonaConfig } from "@/data/personas";
import type { MarketingChannel, MarketingLanguage } from "@/lib/marketing-types";

export type MarketingPackageDTO = {
  id: string;
  tourId: string;
  channel: MarketingChannel;
  language: MarketingLanguage;
  headline: string;
  teaser: string;
  longText: string;
  socialCaptions: string[];
  imageUrl?: string | null;
  updatedAt: string;
};

export type ChatMessageDTO = {
  id: string;
  role: string;
  content: string;
  createdAt: string;
};

export type TourWithRelations = Tour & {
  marketingPackages: MarketingPackage[];
  chatMessages: ChatMessage[];
};

export function toMarketingPackageDTO(
  pkg: MarketingPackage,
): MarketingPackageDTO {
  let captions: string[] = [];
  if (typeof pkg.socialCaptions === "string") {
    try {
      const parsed = JSON.parse(pkg.socialCaptions);
      if (Array.isArray(parsed)) {
        captions = parsed.filter((item): item is string => typeof item === "string");
      }
    } catch {
      captions = [];
    }
  }

  return {
    id: pkg.id.toString(),
    tourId: pkg.tourId.toString(),
    channel: pkg.channel as MarketingChannel,
    language: pkg.languageCode as MarketingLanguage,
    headline: pkg.headline,
    teaser: pkg.teaser,
    longText: pkg.longText,
    socialCaptions: captions,
    imageUrl: pkg.imageUrl ?? undefined,
    updatedAt: pkg.updatedAt.toISOString(),
  };
}

export function toChatMessageDTO(message: ChatMessage): ChatMessageDTO {
  return {
    id: message.id.toString(),
    role: message.role,
    content: message.content,
    createdAt: message.createdAt.toISOString(),
  };
}

export type MarketingGenerationContext = {
  tour: Tour;
  persona: PersonaConfig;
  channel: MarketingChannel;
  language: MarketingLanguage;
  existingPackage?: MarketingPackageDTO | null;
  chatHistory?: ChatMessageDTO[];
};

