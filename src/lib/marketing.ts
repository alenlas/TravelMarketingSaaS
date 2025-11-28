import type {
  ChatMessage,
  MarketingChannel,
  MarketingLanguage,
  MarketingPackage,
  Tour,
} from "@prisma/client";
import type { PersonaConfig } from "@/data/personas";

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

export type ChatMessageDTO = Pick<ChatMessage, "id" | "role" | "content"> & {
  createdAt: string;
};

export type TourWithRelations = Tour & {
  marketingPackages: MarketingPackage[];
  chatMessages: ChatMessage[];
};

export function toMarketingPackageDTO(
  pkg: MarketingPackage,
): MarketingPackageDTO {
  return {
    id: pkg.id,
    tourId: pkg.tourId,
    channel: pkg.channel,
    language: pkg.language,
    headline: pkg.headline,
    teaser: pkg.teaser,
    longText: pkg.longText,
    socialCaptions: Array.isArray(pkg.socialCaptions)
      ? (pkg.socialCaptions as string[])
      : [],
    imageUrl: pkg.imageUrl ?? undefined,
    updatedAt: pkg.updatedAt.toISOString(),
  };
}

export function toChatMessageDTO(message: ChatMessage): ChatMessageDTO {
  return {
    id: message.id,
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

