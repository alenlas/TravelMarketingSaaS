export const MARKETING_CHANNELS = ["SOCIAL_MEDIA", "NEWSLETTER", "WEBSITE"] as const;
export type MarketingChannel = (typeof MARKETING_CHANNELS)[number];

export const MARKETING_LANGUAGES = ["DE", "EN"] as const;
export type MarketingLanguage = (typeof MARKETING_LANGUAGES)[number];

export const CHAT_ROLES = ["USER", "ASSISTANT"] as const;
export type ChatRole = (typeof CHAT_ROLES)[number];

