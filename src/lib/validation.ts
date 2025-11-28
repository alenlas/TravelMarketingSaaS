import { z } from "zod";

export const marketingChannelSchema = z.enum([
  "SOCIAL_MEDIA",
  "NEWSLETTER",
  "WEBSITE",
]);

export const marketingLanguageSchema = z.enum(["DE", "EN"]);

export const marketingGenerateSchema = z.object({
  channel: marketingChannelSchema,
  language: marketingLanguageSchema,
  generateImage: z.boolean().optional(),
});

export const marketingImageSchema = z.object({
  channel: marketingChannelSchema,
  language: marketingLanguageSchema,
});

export const marketingChatSchema = z.object({
  message: z.string().min(3, "Bitte mindestens drei Zeichen eingeben."),
  channel: marketingChannelSchema,
  language: marketingLanguageSchema,
});

