/* eslint-disable @next/next/no-img-element */
"use client";

import { useMemo, useState } from "react";
import type { ChatMessageDTO, MarketingPackageDTO } from "@/lib/marketing";
import { cn } from "@/lib/utils";

const CHANNEL_OPTIONS = [
  { value: "SOCIAL_MEDIA", label: "Social Media" },
  { value: "NEWSLETTER", label: "Newsletter" },
  { value: "WEBSITE", label: "Website" },
] as const;

const LANGUAGE_OPTIONS = [
  { value: "DE", label: "Deutsch" },
  { value: "EN", label: "Englisch" },
] as const;

type MarketingChannel = (typeof CHANNEL_OPTIONS)[number]["value"];
type MarketingLanguage = (typeof LANGUAGE_OPTIONS)[number]["value"];

type Props = {
  tourSlug: string;
  personaName: string;
  personaSummary: string;
  initialPackages: MarketingPackageDTO[];
  initialChatMessages: ChatMessageDTO[];
  defaultChannel?: MarketingChannel;
  defaultLanguage?: MarketingLanguage;
};

const PLACEHOLDER_IMAGE =
  "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1200&q=80";

export function MarketingWorkspace({
  tourSlug,
  personaName,
  personaSummary,
  initialPackages,
  initialChatMessages,
  defaultChannel = "SOCIAL_MEDIA",
  defaultLanguage = "DE",
}: Props) {
  const [selectedChannel, setSelectedChannel] = useState<MarketingChannel>(defaultChannel);
  const [selectedLanguage, setSelectedLanguage] = useState<MarketingLanguage>(defaultLanguage);
  const [packages, setPackages] = useState<MarketingPackageDTO[]>(initialPackages);
  const [chatMessages, setChatMessages] = useState<ChatMessageDTO[]>(initialChatMessages);
  const [chatInput, setChatInput] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRegeneratingImage, setIsRegeneratingImage] = useState(false);
  const [isChatLoading, setIsChatLoading] = useState(false);

  const currentPackage = useMemo(
    () =>
      packages.find(
        (pkg) => pkg.channel === selectedChannel && pkg.language === selectedLanguage,
      ),
    [packages, selectedChannel, selectedLanguage],
  );

  function upsertPackage(nextPackage: MarketingPackageDTO) {
    setPackages((prev) => {
      const exists = prev.some((pkg) => pkg.id === nextPackage.id);
      if (exists) {
        return prev.map((pkg) => (pkg.id === nextPackage.id ? nextPackage : pkg));
      }

      const sameComboIndex = prev.findIndex(
        (pkg) =>
          pkg.tourId === nextPackage.tourId &&
          pkg.channel === nextPackage.channel &&
          pkg.language === nextPackage.language,
      );
      if (sameComboIndex >= 0) {
        const copy = [...prev];
        copy[sameComboIndex] = nextPackage;
        return copy;
      }
      return [...prev, nextPackage];
    });
  }

  async function handleGenerateMarketing(includeImage: boolean) {
    setIsGenerating(true);
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      const response = await fetch(`/api/tours/${tourSlug}/marketing`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          channel: selectedChannel,
          language: selectedLanguage,
          generateImage: includeImage,
        }),
      });

      if (!response.ok) {
        throw new Error("AI-Marketing konnte nicht erstellt werden.");
      }

      const data = (await response.json()) as { package: MarketingPackageDTO };
      upsertPackage(data.package);
      setStatusMessage("Marketing-Paket aktualisiert.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unbekannter Fehler bei der Generierung.",
      );
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleImageRegeneration() {
    if (!currentPackage) {
      setErrorMessage("Bitte zuerst ein Marketing-Paket erstellen.");
      return;
    }
    setIsRegeneratingImage(true);
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      const response = await fetch(`/api/tours/${tourSlug}/image`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel: selectedChannel,
          language: selectedLanguage,
        }),
      });
      if (!response.ok) {
        throw new Error("Bild konnte nicht neu erzeugt werden.");
      }
      const data = (await response.json()) as { package: MarketingPackageDTO };
      upsertPackage(data.package);
      setStatusMessage("Neues Kampagnenbild generiert.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Bild-Generation fehlgeschlagen.");
    } finally {
      setIsRegeneratingImage(false);
    }
  }

  async function handleChatSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!chatInput.trim()) {
      return;
    }
    setIsChatLoading(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const response = await fetch(`/api/tours/${tourSlug}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: chatInput.trim(),
          channel: selectedChannel,
          language: selectedLanguage,
        }),
      });
      if (!response.ok) {
        throw new Error("Chat-Antwort konnte nicht erstellt werden.");
      }
      const data = (await response.json()) as {
        package: MarketingPackageDTO;
        chatMessages: ChatMessageDTO[];
      };
      upsertPackage(data.package);
      setChatMessages(data.chatMessages);
      setChatInput("");
      setStatusMessage("Texte wurden nach Wunsch angepasst.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Chat fehlgeschlagen.");
    } finally {
      setIsChatLoading(false);
    }
  }

  const lastUpdatedLabel = currentPackage
    ? new Intl.DateTimeFormat("de-DE", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(currentPackage.updatedAt))
    : null;

  return (
    <section
      id="marketing"
      className="rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-sm lg:p-8"
    >
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Marketing-Paket</p>
          <h3 className="text-2xl font-semibold text-slate-900">AI-Kampagne steuern</h3>
          <p className="text-sm text-slate-500">
            Persona: <span className="font-medium text-slate-800">{personaName}</span> ·{" "}
            {personaSummary}
          </p>
        </div>
        <div className="flex flex-col gap-2 text-xs text-slate-500 md:text-right">
          <span>Ausspielung & Sprache wählen</span>
          <div className="flex flex-wrap gap-2">
            <select
              className="rounded-full border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 focus:border-slate-900 focus:outline-none"
              value={selectedChannel}
              onChange={(event) => setSelectedChannel(event.target.value as MarketingChannel)}
            >
              {CHANNEL_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <select
              className="rounded-full border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 focus:border-slate-900 focus:outline-none"
              value={selectedLanguage}
              onChange={(event) => setSelectedLanguage(event.target.value as MarketingLanguage)}
            >
              {LANGUAGE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[2fr,1fr]">
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="inline-flex items-center justify-center rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              onClick={() => handleGenerateMarketing(true)}
              disabled={isGenerating}
            >
              {isGenerating ? "Wird erzeugt …" : "Marketing-Paket erzeugen/aktualisieren"}
            </button>
            <button
              type="button"
              className="inline-flex items-center justify-center rounded-full border border-slate-900 px-5 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-900 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
              onClick={handleImageRegeneration}
              disabled={isRegeneratingImage}
            >
              {isRegeneratingImage ? "Bild wird erstellt …" : "Bild neu erzeugen"}
            </button>
            {lastUpdatedLabel && (
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Aktualisiert: {lastUpdatedLabel}
              </span>
            )}
          </div>

          {statusMessage && (
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-2 text-sm text-emerald-700">
              {statusMessage}
            </div>
          )}
          {errorMessage && (
            <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-2 text-sm text-red-700">
              {errorMessage}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <p className="text-xs uppercase tracking-[0.4em] text-slate-400">Headline</p>
              <h4 className="mt-1 text-2xl font-semibold text-slate-900">
                {currentPackage?.headline ?? "Noch keine Headline – bitte Paket generieren."}
              </h4>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.4em] text-slate-400">Teaser</p>
              <p className="mt-1 text-base text-slate-600">
                {currentPackage?.teaser ?? "Kurzer Teaser erscheint hier nach der Generierung."}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.4em] text-slate-400">
                Langtext (Website/Newsletter)
              </p>
              <p className="mt-1 whitespace-pre-line text-base leading-relaxed text-slate-700">
                {currentPackage?.longText ??
                  "Ausführliche Copy für Website oder Newsletter wird hier angezeigt, sobald die KI das Paket erstellt hat."}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.4em] text-slate-400">
                Social-Media-Captions
              </p>
              <ul className="mt-2 list-disc space-y-2 pl-5 text-sm text-slate-700">
                {(currentPackage?.socialCaptions ?? []).length ? (
                  currentPackage!.socialCaptions.map((caption) => (
                    <li key={caption} className="leading-relaxed">
                      {caption}
                    </li>
                  ))
                ) : (
                  <li className="text-slate-400">
                    Hier erscheinen 2–3 Vorschläge für Posts und Reels.
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="overflow-hidden rounded-3xl border border-slate-200">
            <div className="h-64 w-full bg-slate-100">
              <img
                src={currentPackage?.imageUrl ?? PLACEHOLDER_IMAGE}
                alt="Aktuelles Marketingbild"
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="border-t border-slate-100 bg-white px-4 py-3 text-xs text-slate-500">
              Visual zeigt bewusst keine echten Gäste – KI generiert eine stimmige Stimmung
              entsprechend der Persona.
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white/80 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Feintuning</p>
                <h4 className="text-lg font-semibold text-slate-900">Chat mit dem KI-Coach</h4>
              </div>
              <span className="text-xs text-slate-500">
                Wünsche an Texte oder Bild jederzeit möglich
              </span>
            </div>

            <div className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
              {chatMessages.length === 0 && (
                <p className="text-sm text-slate-500">
                  Noch keine Konversation. Stelle eine Anfrage wie „Sprich jüngere Zielgruppe an“.
                </p>
              )}
              {chatMessages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "max-w-[85%] rounded-2xl px-4 py-2 text-sm leading-relaxed",
                    message.role === "USER"
                      ? "ml-auto bg-slate-900 text-white"
                      : "mr-auto bg-slate-100 text-slate-800",
                  )}
                >
                  {message.content}
                </div>
              ))}
            </div>

            <form onSubmit={handleChatSubmit} className="mt-4 flex flex-col gap-3">
              <textarea
                className="min-h-[90px] w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-700 shadow-sm focus:border-slate-900 focus:outline-none"
                placeholder="Wünsche an die Texte oder das Bild hier eingeben …"
                value={chatInput}
                onChange={(event) => setChatInput(event.target.value)}
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={isChatLoading}
              >
                {isChatLoading ? "Senden …" : "Senden"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

